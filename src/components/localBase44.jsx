// Initial Mock Data
const initialData = {
  "User": [
    {
      "id": "user_1",
      "email": "demo@example.com",
      "full_name": "Demo User",
      "created_date": "2023-01-01T00:00:00Z",
      "role": "admin"
    }
  ],
  "Listing": [
    {
      "id": "listing_1",
      "company_name": "Acme Construction",
      "directory_type": "business",
      "category": "Construction",
      "business_type": "Construction & Home Improvement",
      "description": "Quality construction services for residential and commercial properties.",
      "city": "New York",
      "state": "NY",
      "created_by": "demo@example.com",
      "created_date": "2023-01-02T00:00:00Z",
      "verified": true,
      "logo_url": "https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=200&h=200&fit=crop",
      "services_offered": ["Renovation", "New Build", "Consulting"]
    },
    {
      "id": "listing_2",
      "company_name": "Tech Solutions",
      "directory_type": "business",
      "category": "Technology",
      "business_type": "Web Development & Design",
      "description": "Modern web solutions for growing businesses.",
      "city": "San Francisco",
      "state": "CA",
      "created_by": "demo@example.com",
      "created_date": "2023-01-03T00:00:00Z",
      "verified": true,
      "services_offered": ["Web Design", "SEO", "App Development"]
    }
  ],
  "Project": [
    {
      "id": "proj_1",
      "title": "Kitchen Remodel",
      "description": "Complete kitchen renovation project template",
      "difficulty": "Moderate",
      "active": true
    }
  ],
  "Message": [],
  "Lead": [],
  "Review": [],
  "Favorite": [],
  "UserProject": [],
  "Job": [],
  "Franchise": [],
  "BlogPost": [],
  "Coupon": [],
  "Transaction": [],
  "ServiceCard": [],
  "Customer": [],
  "ProjectBid": []
};

const DB_KEY = 'base44_local_db';

// Initialize DB if empty
if (!localStorage.getItem(DB_KEY)) {
  localStorage.setItem(DB_KEY, JSON.stringify(initialData));
}

// Helper to simulate delay
const delay = (ms = 300) => new Promise(resolve => setTimeout(resolve, ms));

class LocalDB {
  getDb() {
    return JSON.parse(localStorage.getItem(DB_KEY) || '{}');
  }

  saveDb(data) {
    localStorage.setItem(DB_KEY, JSON.stringify(data));
  }

  getCollection(entityName) {
    const db = this.getDb();
    return db[entityName] || [];
  }

  saveCollection(entityName, collection) {
    const db = this.getDb();
    db[entityName] = collection;
    this.saveDb(db);
  }

  // CRUD Operations
  async list(entityName, sort, limit) {
    await delay();
    let items = this.getCollection(entityName);
    // Basic sort handling (descending only for now if starts with -)
    if (sort && typeof sort === 'string' && sort.startsWith('-')) {
      const field = sort.substring(1);
      items.sort((a, b) => (a[field] < b[field] ? 1 : -1));
    }
    if (limit) {
      items = items.slice(0, limit);
    }
    return items;
  }

  async filter(entityName, query, sort, limit) {
    await delay();
    let items = this.getCollection(entityName);
    
    // Filter implementation
    if (query) {
      items = items.filter(item => {
        for (const key in query) {
          const value = query[key];
          // Handle MongoDB style operators
          if (typeof value === 'object' && value !== null) {
            if (value.$in && Array.isArray(value.$in)) {
              if (!value.$in.includes(item[key])) return false;
            }
            // Add other operators if needed
          } else if (item[key] !== value) {
            return false;
          }
        }
        return true;
      });
    }

    if (sort && typeof sort === 'string' && sort.startsWith('-')) {
      const field = sort.substring(1);
      items.sort((a, b) => (a[field] < b[field] ? 1 : -1));
    }
    if (limit) {
      items = items.slice(0, limit);
    }
    return items;
  }

  async create(entityName, data) {
    await delay();
    const items = this.getCollection(entityName);
    const newItem = {
      ...data,
      id: `${entityName.toLowerCase()}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      created_date: new Date().toISOString(),
      updated_date: new Date().toISOString(),
      created_by: 'demo@example.com' // Default mock user
    };
    items.push(newItem);
    this.saveCollection(entityName, items);
    return newItem;
  }

  async update(entityName, id, data) {
    await delay();
    const items = this.getCollection(entityName);
    const index = items.findIndex(i => i.id === id);
    if (index === -1) throw new Error('Item not found');
    
    const updatedItem = { ...items[index], ...data, updated_date: new Date().toISOString() };
    items[index] = updatedItem;
    this.saveCollection(entityName, items);
    return updatedItem;
  }

  async delete(entityName, id) {
    await delay();
    let items = this.getCollection(entityName);
    items = items.filter(i => i.id !== id);
    this.saveCollection(entityName, items);
    return { success: true };
  }
}

const db = new LocalDB();

// Mock Entity Handler
const createEntityHandler = (entityName) => ({
  list: (sort, limit) => db.list(entityName, sort, limit),
  filter: (query, sort, limit) => db.filter(entityName, query, sort, limit),
  create: (data) => db.create(entityName, data),
  update: (id, data) => db.update(entityName, id, data),
  delete: (id) => db.delete(entityName, id),
  schema: () => ({}) // Mock schema return
});

// Import auth service for real authentication
import { authService } from "@/services/auth";

// Base44 SDK with real auth and mock entities
export const base44 = {
  auth: {
    me: async () => {
      // First check if we have a stored user
      const storedUser = authService.getUser();
      if (storedUser) {
        return storedUser;
      }
      
      // If we have a token, fetch user from API
      if (authService.hasToken()) {
        try {
          const response = await authService.me();
          if (response.success && response.data) {
            return response.data;
          }
        } catch (error) {
          console.error("Failed to fetch user:", error);
        }
      }
      
      // Return null if not authenticated
      return null;
    },
    updateMe: async (data) => {
      try {
        const response = await authService.updateMe(data);
        if (response.success && response.data) {
          return response.data;
        }
        return data;
      } catch (error) {
        console.error("Failed to update user:", error);
        return data;
      }
    },
    logout: async () => {
      await authService.logout();
      window.location.href = '/Login';
    },
    redirectToLogin: async () => {
      authService.redirectToLogin();
    },
    isAuthenticated: async () => {
      return authService.hasToken();
    },
    login: async (credentials) => {
      return await authService.login(credentials);
    },
    register: async (userData) => {
      return await authService.register(userData);
    }
  },
  
  entities: new Proxy({}, {
    get: (target, prop) => createEntityHandler(prop)
  }),

  integrations: {
    Core: {
      UploadFile: async ({ file }) => {
        // Mock upload - return a fake URL or create a blob URL if possible (simulated)
        return { file_url: "https://via.placeholder.com/300" };
      },
      InvokeLLM: async () => {
        return "Mock LLM Response";
      },
      SendEmail: async () => {
        console.log("Mock email sent");
        return { success: true };
      }
    }
  }
};