const Post = require('../models/Post');
const Comment = require('../models/Comment');

const getPosts = async (req, res, next) => {
  try {
    const posts = await Post.find()
      .sort('-createdAt')
      .populate('author', 'fullName username avatar');
    res.status(200).json({ success: true, count: posts.length, data: posts });
  } catch (err) {
    next(err);
  }
};

const createPost = async (req, res, next) => {
  try {
    const { content, imageUrl } = req.body;
    if (!content || !content.trim()) {
      const err = new Error('Post content is required');
      err.statusCode = 400;
      return next(err);
    }
    const post = await Post.create({
      author: req.user._id,
      content: content.trim(),
      imageUrl: imageUrl || '',
    });
    const populated = await post.populate('author', 'fullName username avatar');
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

const likePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      const err = new Error('Post not found');
      err.statusCode = 404;
      return next(err);
    }
    const userId = req.user._id.toString();
    const index = post.likes.findIndex((id) => id.toString() === userId);
    if (index === -1) {
      post.likes.push(req.user._id);
    } else {
      post.likes.splice(index, 1);
    }
    await post.save();
    res.status(200).json({ success: true, data: post });
  } catch (err) {
    next(err);
  }
};

const addComment = async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      const err = new Error('Comment text is required');
      err.statusCode = 400;
      return next(err);
    }
    const post = await Post.findById(req.params.id);
    if (!post) {
      const err = new Error('Post not found');
      err.statusCode = 404;
      return next(err);
    }
    const comment = await Comment.create({
      post: post._id,
      author: req.user._id,
      text: text.trim(),
    });
    const populated = await comment.populate('author', 'fullName username avatar');
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      const err = new Error('Post not found');
      err.statusCode = 404;
      return next(err);
    }
    const isOwner = post.author.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      const err = new Error('Not authorized to delete this post');
      err.statusCode = 403;
      return next(err);
    }
    await Comment.deleteMany({ post: post._id });
    await post.deleteOne();
    res.status(200).json({ success: true, message: 'Post deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getPosts, createPost, likePost, addComment, deletePost };
