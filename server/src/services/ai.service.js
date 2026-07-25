const axios = require('axios');

const HF_API_URL = 'https://router.huggingface.co/hf-inference/models/sentence-transformers/all-MiniLM-L6-v2/pipeline/feature-extraction';

// Get a vector embedding for a piece of text using Hugging Face's model
const getEmbedding = async (text) => {
  try {
    const response = await axios.post(
      HF_API_URL,
      { inputs: text },
      {
        headers: {
          Authorization: `Bearer ${process.env.HUGGINGFACE_API_KEY}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error('Hugging Face API error:', error.response?.status, error.response?.data || error.message);
    return null;
  }
};

// Standard cosine similarity between two equal-length vectors — returns 0 to 1
const cosineSimilarity = (vecA, vecB) => {
  if (!vecA || !vecB || vecA.length !== vecB.length) return 0;

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
};

// Compare a gig's required skills against a freelancer's skills — returns a 0-100 match score
const calculateSkillMatch = async (gigSkills, freelancerSkills) => {
  if (!gigSkills?.length || !freelancerSkills?.length) return 0;

  const gigText = gigSkills.join(', ');
  const freelancerText = freelancerSkills.map((s) => s.name || s).join(', ');

  const [gigEmbedding, freelancerEmbedding] = await Promise.all([
    getEmbedding(gigText),
    getEmbedding(freelancerText),
  ]);

  if (!gigEmbedding || !freelancerEmbedding) return 0;

  const similarity = cosineSimilarity(gigEmbedding, freelancerEmbedding);
  return Math.round(similarity * 100);
};

module.exports = { getEmbedding, cosineSimilarity, calculateSkillMatch };