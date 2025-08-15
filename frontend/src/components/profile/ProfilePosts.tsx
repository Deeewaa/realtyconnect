import React, { useState, useCallback } from 'react';
import { 
  Box, 
  Paper, 
  Typography, 
  TextField, 
  Button, 
  Avatar, 
  Card, 
  CardHeader, 
  CardMedia, 
  CardContent, 
  CardActions, 
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import { 
  ThumbUp as LikeIcon, 
  Comment as CommentIcon, 
  Share as ShareIcon,
  MoreVert as MoreIcon,
  Delete as DeleteIcon,
  Edit as EditIcon
} from '@mui/icons-material';

interface Post {
  id: number;
  author: string;
  timestamp: string;
  content: string;
  image?: string;
  likes: number;
  comments: number;
}

const ProfilePosts: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([
    {
      id: 1,
      author: 'John Doe',
      timestamp: '2 hours ago',
      content: 'Just finished an amazing project at work! 🚀',
      image: '/project-screenshot.jpg',
      likes: 42,
      comments: 7
    },
    {
      id: 2,
      author: 'John Doe',
      timestamp: '1 day ago',
      content: 'Enjoying a beautiful sunset in the city.',
      image: '/sunset.jpg',
      likes: 28,
      comments: 3
    }
  ]);

  const [newPostContent, setNewPostContent] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editedPostContent, setEditedPostContent] = useState('');

  const handleCreatePost = () => {
    if (newPostContent.trim() || selectedImage) {
      const newPost: Post = {
        id: posts.length + 1,
        author: 'John Doe',
        timestamp: 'Just now',
        content: newPostContent,
        image: selectedImage || undefined,
        likes: 0,
        comments: 0
      };
      setPosts([newPost, ...posts]);
      setNewPostContent('');
      setSelectedImage(null);
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePostMenuOpen = (event: React.MouseEvent<HTMLElement>, post: Post) => {
    setAnchorEl(event.currentTarget);
    setSelectedPost(post);
  };

  const handlePostMenuClose = () => {
    setAnchorEl(null);
    setSelectedPost(null);
  };

  const handleEditPost = () => {
    if (selectedPost) {
      setPosts(posts.map(post => 
        post.id === selectedPost.id 
          ? { ...post, content: editedPostContent } 
          : post
      ));
      setIsEditDialogOpen(false);
      handlePostMenuClose();
    }
  };

  const handleDeletePost = () => {
    if (selectedPost) {
      setPosts(posts.filter(post => post.id !== selectedPost.id));
      handlePostMenuClose();
    }
  };

  return (
    <Box>
      {/* Create Post Section */}
      <Paper elevation={3} sx={{ p: 2, mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Avatar sx={{ mr: 2 }} src="/profile-pic.jpg" />
          <TextField
            fullWidth
            multiline
            rows={3}
            variant="outlined"
            placeholder="What's on your mind?"
            value={newPostContent}
            onChange={(e) => setNewPostContent(e.target.value)}
          />
        </Box>
        {selectedImage && (
          <Box sx={{ mb: 2, position: 'relative' }}>
            <img 
              src={selectedImage} 
              alt="Selected" 
              style={{ 
                maxWidth: '100%', 
                maxHeight: '300px', 
                objectFit: 'cover' 
              }} 
            />
            <IconButton
              sx={{ 
                position: 'absolute', 
                top: 0, 
                right: 0, 
                color: 'white', 
                backgroundColor: 'rgba(0,0,0,0.5)' 
              }}
              onClick={() => setSelectedImage(null)}
            >
              <DeleteIcon />
            </IconButton>
          </Box>
        )}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Button variant="text" component="label">
            Add Image
            <input 
              type="file" 
              hidden 
              accept="image/*"
              onChange={handleImageUpload}
            />
          </Button>
          <Button 
            variant="contained" 
            onClick={handleCreatePost}
            disabled={!newPostContent.trim() && !selectedImage}
          >
            Post
          </Button>
        </Box>
      </Paper>

      {/* Posts List */}
      {posts.map((post) => (
        <Card key={post.id} sx={{ mb: 2 }}>
          <CardHeader
            avatar={<Avatar src="/profile-pic.jpg" />}
            action={
              <IconButton onClick={(e) => handlePostMenuOpen(e, post)}>
                <MoreIcon />
              </IconButton>
            }
            title={post.author}
            subheader={post.timestamp}
          />
          
          {post.content && (
            <CardContent>
              <Typography variant="body2" color="text.secondary">
                {post.content}
              </Typography>
            </CardContent>
          )}
          
          {post.image && (
            <CardMedia
              component="img"
              height="250"
              image={post.image}
              alt="Post image"
            />
          )}
          
          <CardActions>
            <IconButton>
              <LikeIcon /> <Typography variant="body2" sx={{ ml: 1 }}>{post.likes}</Typography>
            </IconButton>
            <IconButton>
              <CommentIcon /> <Typography variant="body2" sx={{ ml: 1 }}>{post.comments}</Typography>
            </IconButton>
            <IconButton>
              <ShareIcon />
            </IconButton>
          </CardActions>
        </Card>
      ))}

      {/* Post Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handlePostMenuClose}
      >
        <MenuItem 
          onClick={() => {
            setIsEditDialogOpen(true);
            setEditedPostContent(selectedPost?.content || '');
          }}
        >
          <EditIcon sx={{ mr: 1 }} /> Edit
        </MenuItem>
        <MenuItem onClick={handleDeletePost}>
          <DeleteIcon sx={{ mr: 1 }} /> Delete
        </MenuItem>
      </Menu>

      {/* Edit Post Dialog */}
      <Dialog 
        open={isEditDialogOpen} 
        onClose={() => setIsEditDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Edit Post</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            fullWidth
            multiline
            rows={4}
            value={editedPostContent}
            onChange={(e) => setEditedPostContent(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleEditPost} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ProfilePosts;
