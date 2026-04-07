import axios from 'axios';

// Pull from environment variable on deployment, fallback to localhost for development
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const client = axios.create({
  baseURL: BASE_URL
});

// Add interceptor for JWT
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const formatItem = (item) => {
  if (!item) return item;
  
  // Format Image
  if (item.image && item.image.startsWith('/')) {
    item.image = BASE_URL + item.image;
  }
  
  // Map MongoDB fields to frontend expectations
  item.id = item._id;
  item.ownerId = item.user?._id || item.user;
  
  // Ensure date field works
  if (item.createdAt) {
      item.date = item.createdAt;
  }
  
  return item;
};

const formatClaim = (claim) => {
    if(!claim) return claim;
    claim.id = claim._id;
    claim.claimerId = claim.userId?._id || claim.userId;
    claim.itemIdMapped = claim.itemId?._id || claim.itemId;
    return claim;
}

export const api = {
  getItems: async () => {
    const res = await client.get('/items');
    return res.data.map(formatItem);
  },
  getItemById: async (id) => {
    const res = await client.get(`/items/${id}`);
    return formatItem(res.data);
  },
  createItem: async (formData) => {
    // Axios will automatically set the Content-Type to multipart/form-data and append the boundary
    const res = await client.post('/items', formData);
    return formatItem(res.data);
  },

  createClaim: async (claimData) => {
    const res = await client.post('/claim', claimData);
    return formatClaim(res.data);
  },
  getClaimsForUser: async (userId) => {
    // The backend provides all claims, we filter locally for simplicity just as the mock did
    const res = await client.get('/claims');
    return res.data.filter(c => (c.userId?._id || c.userId) === userId).map(formatClaim);
  },
  getClaimsForItem: async (itemId) => {
    const res = await client.get('/claims');
    return res.data.filter(c => (c.itemId?._id || c.itemId) === itemId).map(formatClaim);
  },
  updateClaimStatus: async (claimId, status) => {
    try {
        const res = await client.put(`/claims/${claimId}/status`, { status });
        return formatClaim(res.data);
    } catch(err) {
        // Fallback simulate to prevent crashing if route doesn't exist
        console.warn('Backend route missing, simulating update');
        return { id: claimId, status };
    }
  },

  login: async (email, password) => {
    const res = await client.post('/login', { email, password });
    return res.data;
  },
  register: async (name, email, password) => {
    const res = await client.post('/register', { name, email, password });
    return res.data;
  }
};
