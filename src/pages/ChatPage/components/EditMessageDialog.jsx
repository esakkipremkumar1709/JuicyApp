import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button
} from '@mui/material';

const EditMessageDialog = ({
  editDialogOpen,
  setEditDialogOpen,
  setEditingMessage,
  editText,
  setEditText,
  handleSaveEdit
}) => {
  return (
    <Dialog
      open={editDialogOpen}
      onClose={() => { setEditDialogOpen(false); setEditingMessage(null); }}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          bgcolor: 'var(--surface-color, #fff)',
          color: 'var(--text-color, #000)',
          p: 1
        }
      }}
    >
      <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>Edit Message</DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          margin="dense"
          type="text"
          fullWidth
          variant="outlined"
          multiline
          maxRows={4}
          value={editText}
          onChange={(e) => setEditText(e.target.value)}
          sx={{
            mt: 1,
            '& .MuiOutlinedInput-root': {
              borderRadius: 2
            }
          }}
        />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={() => { setEditDialogOpen(false); setEditingMessage(null); }} color="inherit" sx={{ textTransform: 'none', fontWeight: 600 }}>
          Cancel
        </Button>
        <Button
          onClick={handleSaveEdit}
          variant="contained"
          sx={{
            bgcolor: 'var(--primary-color, #ec407a)',
            color: '#fff',
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: 600,
            '&:hover': { bgcolor: 'var(--primary-color, #d81b60)' }
          }}
        >
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default EditMessageDialog;
