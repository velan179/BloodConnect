import mongoose from 'mongoose';

const greetingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    stack: {
      type: [String],
      default: ['MongoDB', 'Express.js', 'React.js', 'Node.js'],
    },
  },
  { timestamps: true }
);

const Greeting = mongoose.model('Greeting', greetingSchema);
export default Greeting;
