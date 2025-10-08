import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Import models
import File from '../models/File.js';
import Summary from '../models/Summary.js';
import Quiz from '../models/Quiz.js';
import Flashcard from '../models/Flashcard.js';
import UserSession from '../models/UserSession.js';
import Contest from '../models/Contest.js';

dotenv.config();

// Use local MongoDB URI for development
const MONGODB_URI = process.env.MONGODB_URI;
const DB_NAME = process.env.DB_NAME || 'study_genie';

export async function initDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI, {
      dbName: DB_NAME,
    });

    console.log('✅ Connected to MongoDB successfully');
    console.log(`📊 Database: ${DB_NAME}`);

    // Set up connection event listeners
    mongoose.connection.on('error', (error) => {
      console.error('❌ MongoDB connection error:', error);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️ MongoDB disconnected');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('🔄 MongoDB reconnected');
    });

    // Create indexes for better performance
    await createIndexes();

  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    throw error;
  }
}

async function createIndexes() {
  try {
    // Create indexes for better query performance
    await File.createIndexes();
    await Summary.createIndexes();
    await Quiz.createIndexes();
    await Flashcard.createIndexes();
    await UserSession.createIndexes();
    await Contest.createIndexes();
    
  } catch (error) {
    // Failed to create some indexes
  }
}

// Export models for easy access
export {
  File,
  Summary,
  Quiz,
  Flashcard,
  UserSession,
  Contest,
  mongoose
};

// Helper functions for common database operations
export const dbHelpers = {
  // Check if database is connected
  isConnected: () => {
    return mongoose.connection.readyState === 1;
  },

  // Get database stats
  getStats: async () => {
    try {
      const stats = await mongoose.connection.db.stats();
      return {
        collections: stats.collections,
        objects: stats.objects,
        dataSize: stats.dataSize,
        storageSize: stats.storageSize,
        indexes: stats.indexes
      };
    } catch (error) {
      return null;
    }
  },

  // Close database connection
  close: async () => {
    try {
      await mongoose.connection.close();
    } catch (error) {
      // Error closing database connection
    }
  },

  // Health check
  healthCheck: async () => {
    try {
      const state = mongoose.connection.readyState;
      const states = {
        0: 'disconnected',
        1: 'connected',
        2: 'connecting',
        3: 'disconnecting'
      };
      
      return {
        status: states[state] || 'unknown',
        connected: state === 1,
        host: mongoose.connection.host,
        port: mongoose.connection.port,
        name: mongoose.connection.name
      };
    } catch (error) {
      return {
        status: 'error',
        connected: false,
        error: error.message
      };
    }
  }
};
