import axios from 'axios';

/**
 * Sends the user query to our backend NLP endpoint which securely calls Anthropic's Claude.
 * 
 * @param {string} query - The human-language query from the user
 * @param {Array<Object>} fieldMetadata - Metadata fields for the selected entity
 * @returns {Promise<{ chartConfig: Object|null, error: string|null }>} Result of the query translation
 */
export async function parseNLPQuery(query, fieldMetadata) {
  try {
    const response = await axios.post('/api/nlp', {
      query,
      fieldMetadata
    });
    
    return {
      chartConfig: response.data?.chartConfig || null,
      error: response.data?.error || null,
    };
  } catch (error) {
    console.error('Error calling backend NLP proxy:', error);
    const apiError = error.response?.data?.error || error.message || 'Error processing request';
    return {
      chartConfig: null,
      error: apiError,
    };
  }
}

