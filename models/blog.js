const mongoose = require("mongoose");

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    content: {
      type: String,
      required: true,
      trim: true,
    },

    coverImageURL: {
      type: String,
      default: "", 
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    likes: {
  type: Number,
  default: 0,
},

likedBy: [{
  type: mongoose.Schema.Types.ObjectId,
  ref: "User"
}],

  },
  { timestamps: true }
);

module.exports = mongoose.model("Blog", blogSchema);