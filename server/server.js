import express from 'express';
import cors from 'cors';
import axios from 'axios';
import dotenv from 'dotenv';
import { z } from 'zod';

// Load environment variables from .env file
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const SF_BASE_URL = 'https://apisalesdemo2.successfactors.eu/odata/v2';

app.use(cors());
app.use(express.json());

// Logger middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.originalUrl}`);
  next();
});

// Helper to base64 encode credentials
const getAuthHeader = () => {
  const company = process.env.SF_COMPANY || 'SFCPART001143';
  const username = process.env.SF_USER || 'GLA_USER_1';
  const password = process.env.SF_PASS || 'Fjvezb333@';
  
  const credentials = `${username}@${company}:${password}`;
  
  // Buffer in Node.js handles base64 encoding
  return `Basic ${Buffer.from(credentials).toString('base64')}`;
};

// Unified proxy endpoint for User and Position
app.get('/odata/v2/:entity', async (req, res) => {
  const { entity } = req.params;
  
  if (entity !== 'User' && entity !== 'Position') {
    return res.status(400).json({ error: 'Invalid entity name requested.' });
  }

  try {
    const authHeader = getAuthHeader();
    
    // Forward all incoming OData query parameters
    const params = {
      $format: 'json',
    };
    
    if (req.query.$top) params.$top = req.query.$top;
    if (req.query.$skip) params.$skip = req.query.$skip;
    if (req.query.$filter) params.$filter = req.query.$filter;

    console.log(`[Proxy Request] Forwarding request to SuccessFactors: ${entity}`);
    console.log(`  Filters: "${params.$filter || 'None'}" | Top: ${params.$top || 'default'} | Skip: ${params.$skip || '0'}`);

    const response = await axios.get(`${SF_BASE_URL}/${entity}`, {
      headers: {
        'Authorization': authHeader,
        'Accept': 'application/json',
      },
      params: params,
    });

    console.log(`[Proxy Response] Success. Retrieved ${response.data?.d?.results?.length || 0} records.`);
    res.json(response.data);
  } catch (error) {
    console.error(`[Proxy Error] Fail for entity ${entity}:`, error.message);
    
    const statusCode = error.response?.status || 500;
    const errorMessage = error.response?.data?.error?.message?.value || error.message || 'Unknown server error during proxying.';
    
    // Mirror standard OData error object structure so the client parses it correctly
    res.status(statusCode).json({
      error: {
        message: {
          value: errorMessage
        }
      }
    });
  }
});
// NLP Proxy endpoint to route Claude messages securely and prevent CORS errors
app.post('/api/nlp', async (req, res) => {
  const { query, fieldMetadata } = req.body;
  const apiKey = process.env.ANTHROPIC_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: 'Anthropic API key is not configured on the backend server.' });
  }

  try {
    const fieldsList = fieldMetadata
      .map(f => {
        const typeStr = f.type === 'number' ? 'numeric' : 'categorical';
        return `- ${f.key} (${f.label}) — ${typeStr}`;
      })
      .join('\n');

    const systemPrompt = "You are an HR data visualization assistant. Convert the user's request into a JSON chart spec. Return ONLY valid JSON, no markdown, no explanation.";
    
    const userPrompt = `Available fields:
${fieldsList}

User request: ${query}

Return exactly: { "chartType": "bar"|"pie", "groupByField": "<key>", "aggregation": "count"|"sum"|"average", "aggregationField": "<key or null>" }
Rules: groupByField must be categorical. aggregationField required only for sum/average and must be numeric. Default to count and bar if unsure.`;

    const response = await axios.post(
      'https://api.anthropic.com/v1/messages',
      {
        model: 'claude-sonnet-4-6',
        max_tokens: 300,
        system: systemPrompt,
        messages: [
          {
            role: 'user',
            content: userPrompt,
          },
        ],
      },
      {
        headers: {
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json',
        },
      }
    );

    const textContent = response.data?.content?.[0]?.text;
    
    if (!textContent) {
      throw new Error('No content returned from Claude API');
    }

    const cleanedText = textContent
      .replace(/```json/gi, '')
      .replace(/```/g, '')
      .trim();
      
    const chartConfig = JSON.parse(cleanedText);
    res.json({ chartConfig, error: null });
  } catch (error) {
    console.error('[NLP Proxy Error] Failed to parse query:', error.message);
    const errorMsg = error.response?.data?.error?.message || error.message || 'Error processing request';
    res.status(500).json({ chartConfig: null, error: errorMsg });
  }
});

// Schema for Zod login validation
const loginSchema = z.object({
  username: z.string()
    .min(3, "Username must be at least 3 characters long")
    .max(50, "Username cannot exceed 50 characters")
    .regex(/^GLA_USER_10$/, "Access restricted. Only GLA_USER_10 is authorized."),
  password: z.string()
    .min(6, "Password must be at least 6 characters long"),
});

// Authentication endpoint with Zod validation
app.post('/api/login', (req, res) => {
  const result = loginSchema.safeParse(req.body);
  
  if (!result.success) {
    const errorMessage = result.error.issues[0].message;
    return res.status(400).json({ success: false, error: errorMessage });
  }

  const { username, password } = result.data;
  
  // Match strictly against Team 10 credentials (from env or defaults)
  const team10User = process.env.SF_USER || 'GLA_USER_10';
  const team10Pass = process.env.SF_PASS || 'Qggllf426!';
  
  if (username === team10User && password === team10Pass) {
    console.log(`[Auth] User ${username} successfully authenticated.`);
    return res.json({ success: true, user: username });
  } else {
    console.warn(`[Auth Warning] Failed authentication attempt for: ${username}`);
    return res.status(401).json({ success: false, error: 'Invalid username or password. Please try again.' });
  }
});


// Start server
app.listen(PORT, () => {
  console.log(`===========================================================`);
  console.log(` Live SuccessFactors Proxy Server running on port ${PORT}`);
  console.log(` Target Remote Host: ${SF_BASE_URL}`);
  console.log(` User API Route:     http://localhost:${PORT}/odata/v2/User`);
  console.log(` Position API Route: http://localhost:${PORT}/odata/v2/Position`);
  console.log(`===========================================================`);
});
