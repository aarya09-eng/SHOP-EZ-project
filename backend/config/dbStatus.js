import mongoose from 'mongoose';

export const databaseStatus = () => ({ 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' }[mongoose.connection.readyState] || 'unknown');
