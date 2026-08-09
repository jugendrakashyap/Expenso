export const CATEGORIES = [
  { key: 'ALL', label: 'All Photos' },
  { key: 'PEOPLE', label: 'People' },
  { key: 'LANDSCAPES', label: 'Nature & Landscapes' },
  { key: 'FOOD', label: 'Food & Meals' },
  { key: 'DOCUMENTS', label: 'Documents' },
  { key: 'TRAVEL', label: 'Travel' },
  { key: 'CITYSCAPES', label: 'Cityscapes' },
];

export const SAMPLE_LOCAL_PHOTOS = [
  {
    id: 'sample_1',
    url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&auto=format&fit=crop&q=80',
    fullUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1800&auto=format&fit=crop&q=80',
    filename: 'mountain_landscape.jpg',
    createdAt: new Date().toISOString(),
    category: 'LANDSCAPES',
  },
  {
    id: 'sample_2',
    url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=600&auto=format&fit=crop&q=80',
    fullUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=1800&auto=format&fit=crop&q=80',
    filename: 'portrait_session.jpg',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    category: 'PEOPLE',
  },
  {
    id: 'sample_3',
    url: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&auto=format&fit=crop&q=80',
    fullUrl: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=1800&auto=format&fit=crop&q=80',
    filename: 'delicious_pizza.jpg',
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    category: 'FOOD',
  },
  {
    id: 'sample_4',
    url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600&auto=format&fit=crop&q=80',
    fullUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1800&auto=format&fit=crop&q=80',
    filename: 'city_skyline.jpg',
    createdAt: new Date(Date.now() - 259200000).toISOString(),
    category: 'CITYSCAPES',
  },
];
