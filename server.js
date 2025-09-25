const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// --- In-Memory Database ---
// This data will reset every time the server restarts.
// In a real app, you'd use a database like PostgreSQL or MongoDB.

let db = {
    users: {
        john: { name: 'John Doe', initials: 'JD', followers: ['jane'], following: ['jane', 'mike'] },
        jane: { name: 'Jane Smith', initials: 'JS', followers: ['john', 'mike'], following: ['john'] },
        mike: { name: 'Mike Johnson', initials: 'MJ', followers: [], following: ['jane'] },
        sarah: { name: 'Sarah Wilson', initials: 'SW', followers: [], following: [] }
    },
    posts: [
        {
            id: 2,
            author: 'mike',
            content: 'Just finished reading an amazing book about artificial intelligence. The future is fascinating! 🤖',
            timestamp: new Date(Date.now() - 7200000),
            likes: ['jane', 'sarah'],
            comments: [
                { author: 'sarah', content: 'Which book was it?', timestamp: new Date(Date.now() - 6000000) },
                { author: 'mike', content: '"Life 3.0" by Max Tegmark', timestamp: new Date(Date.now() - 5400000) }
            ]
        },
        {
            id: 1,
            author: 'jane',
            content: 'Beautiful sunset today! 🌅 Nature never fails to amaze me.',
            timestamp: new Date(Date.now() - 3600000),
            likes: ['mike'],
            comments: [
                { author: 'mike', content: 'Stunning photo!', timestamp: new Date(Date.now() - 3000000) }
            ]
        }
    ]
};
let postIdCounter = 3;

// --- API Routes ---

// GET all data (for initializing the frontend)
app.get('/api/data', (req, res) => {
    res.json(db);
});

// GET all posts
app.get('/api/posts', (req, res) => {
    // Sort posts by timestamp, newest first
    const sortedPosts = db.posts.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    res.json(sortedPosts);
});

// CREATE a new post
app.post('/api/posts', (req, res) => {
    const { author, content } = req.body;
    if (!author || !content) {
        return res.status(400).json({ message: 'Author and content are required.' });
    }

    const newPost = {
        id: postIdCounter++,
        author,
        content,
        timestamp: new Date(),
        likes: [],
        comments: []
    };
    db.posts.unshift(newPost); // Add to the beginning of the array
    res.status(201).json(newPost);
});

// LIKE a post
app.post('/api/posts/:id/like', (req, res) => {
    const postId = parseInt(req.params.id);
    const { userId } = req.body;
    const post = db.posts.find(p => p.id === postId);

    if (!post || !userId) {
        return res.status(400).json({ message: 'Post ID and User ID are required.' });
    }

    if (post.likes.includes(userId)) {
        // Unlike
        post.likes = post.likes.filter(id => id !== userId);
    } else {
        // Like
        post.likes.push(userId);
    }
    res.json(post);
});

// ADD a comment to a post
app.post('/api/posts/:id/comments', (req, res) => {
    const postId = parseInt(req.params.id);
    const { author, content } = req.body;
    const post = db.posts.find(p => p.id === postId);

    if (!post || !author || !content) {
        return res.status(400).json({ message: 'Post ID, author, and content are required.' });
    }
    
    const newComment = { author, content, timestamp: new Date() };
    post.comments.push(newComment);
    res.status(201).json(post);
});

// FOLLOW/UNFOLLOW a user
app.post('/api/users/follow', (req, res) => {
    const { followerId, followingId } = req.body; // followerId wants to follow followingId

    if (!followerId || !followingId || followerId === followingId) {
        return res.status(400).json({ message: 'Invalid user IDs provided.' });
    }

    const follower = db.users[followerId];
    const following = db.users[followingId];

    if (follower.following.includes(followingId)) {
        // Unfollow
        follower.following = follower.following.filter(id => id !== followingId);
        following.followers = following.followers.filter(id => id !== followerId);
    } else {
        // Follow
        follower.following.push(followingId);
        following.followers.push(followerId);
    }
    res.json({ users: db.users });
});


// Start the Server
app.listen(PORT, () => {
    console.log(`🚀 SocialConnect backend is running on http://localhost:${PORT}`);
});
