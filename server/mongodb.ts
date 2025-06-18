import { MongoClient, Db, Collection } from 'mongodb';

interface MongoUser {
  _id?: string;
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  profileImageUrl?: string;
  hashedPassword?: string;
  createdAt: Date;
  updatedAt: Date;
}

class MongoDBService {
  private client: MongoClient | null = null;
  private db: Db | null = null;
  private users: Collection<MongoUser> | null = null;

  async connect(): Promise<void> {
    if (this.client) return;

    // Use a default MongoDB connection string for development
    // Skip MongoDB connection if no URL provided to avoid blocking server startup
    const connectionString = process.env.MONGODB_URL;
    
    if (!connectionString) {
      console.log('MongoDB URL not provided, skipping MongoDB connection');
      return;
    }
    
    try {
      this.client = new MongoClient(connectionString);
      await this.client.connect();
      this.db = this.client.db('medbook');
      this.users = this.db.collection<MongoUser>('users');
      
      // Create indexes for better performance
      await this.users.createIndex({ email: 1 }, { unique: true });
      await this.users.createIndex({ id: 1 }, { unique: true });
      
      console.log('Connected to MongoDB successfully');
    } catch (error) {
      console.error('Failed to connect to MongoDB:', error);
      // Don't throw error - allow app to continue with PostgreSQL only
    }
  }

  async disconnect(): Promise<void> {
    if (this.client) {
      await this.client.close();
      this.client = null;
      this.db = null;
      this.users = null;
    }
  }

  async saveUser(userData: {
    id: string;
    email: string;
    firstName?: string;
    lastName?: string;
    profileImageUrl?: string;
    hashedPassword?: string;
  }): Promise<MongoUser | null> {
    if (!this.users) {
      console.log('MongoDB not connected, skipping user save to MongoDB');
      return null;
    }

    try {
      const mongoUser: MongoUser = {
        ...userData,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const result = await this.users.insertOne(mongoUser);
      
      if (result.acknowledged) {
        console.log(`User ${userData.email} saved to MongoDB with ID: ${result.insertedId}`);
        return { ...mongoUser, _id: result.insertedId.toString() };
      }
      
      return null;
    } catch (error) {
      console.error('Error saving user to MongoDB:', error);
      return null;
    }
  }

  async updateUser(id: string, updates: Partial<MongoUser>): Promise<MongoUser | null> {
    if (!this.users) return null;

    try {
      const result = await this.users.findOneAndUpdate(
        { id },
        { 
          $set: { 
            ...updates, 
            updatedAt: new Date() 
          } 
        },
        { returnDocument: 'after' }
      );

      if (result) {
        console.log(`User ${id} updated in MongoDB`);
        return result;
      }
      
      return null;
    } catch (error) {
      console.error('Error updating user in MongoDB:', error);
      return null;
    }
  }

  async getUser(id: string): Promise<MongoUser | null> {
    if (!this.users) return null;

    try {
      const user = await this.users.findOne({ id });
      return user;
    } catch (error) {
      console.error('Error fetching user from MongoDB:', error);
      return null;
    }
  }

  async getAllUsers(): Promise<MongoUser[]> {
    if (!this.users) return [];

    try {
      const users = await this.users.find({}).toArray();
      return users;
    } catch (error) {
      console.error('Error fetching all users from MongoDB:', error);
      return [];
    }
  }

  async getUserByEmail(email: string): Promise<MongoUser | null> {
    if (!this.users) return null;

    try {
      const user = await this.users.findOne({ email });
      return user;
    } catch (error) {
      console.error('Error fetching user by email from MongoDB:', error);
      return null;
    }
  }

  isConnected(): boolean {
    return this.client !== null && this.users !== null;
  }
}

export const mongoService = new MongoDBService();