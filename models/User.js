import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  email: { 
    type: String, 
    required: true, 
    unique: true 
  },

  password: { 
    type: String, 
    required: true 
  },

  // Задача 4: Роли
  role: { 
    type: String, 
    enum: ['user', 'admin'], 
    default: 'user' 
  },

  // Задача 2: Принудительная смена пароля
  mustChangePassword: { 
    type: Boolean, 
    default: false 
  }
});

export default mongoose.model('User', userSchema);