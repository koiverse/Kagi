import { useState } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  IconButton,
  InputAdornment,
  Box,
  Divider,
  Typography,
} from '@mui/material'
import { Visibility, VisibilityOff, ContentCopy } from '@mui/icons-material'
import type { PasswordEntry } from '../store/vaultStore'

interface PasswordDialogProps {
  open: boolean
  onClose: () => void
  onSave: (entry: Omit<PasswordEntry, 'id' | 'createdAt' | 'updatedAt'>) => void
  initialData?: PasswordEntry
}

const CATEGORIES = ['Login', 'Credit Card', 'Note', 'Identity']

export const PasswordDialog = ({ open, onClose, onSave, initialData }: PasswordDialogProps) => {
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState(() => {
    if (initialData) {
      return {
        title: initialData.title,
        username: initialData.username || '',
        password: initialData.password || '',
        url: initialData.url || '',
        category: initialData.category || 'Login',
        notes: initialData.notes || '',
        cardNumber: initialData.cardNumber || '',
        cardExpiry: initialData.cardExpiry || '',
        cardCvv: initialData.cardCvv || '',
      }
    }

    return {
      title: '',
      username: '',
      password: '',
      url: '',
      category: 'Login',
      notes: '',
      cardNumber: '',
      cardExpiry: '',
      cardCvv: '',
    }
  })

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }))
  }
  const handleCategoryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setFormData((prev) => {
      if (value === 'Note') {
        return { ...prev, category: value, username: '', password: '', url: '', cardNumber: '', cardExpiry: '', cardCvv: '' }
      }
      if (value === 'Credit Card') {
        return { ...prev, category: value, username: '', password: '', url: '' }
      }
      return { ...prev, category: value }
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const entry =
      formData.category === 'Note'
        ? { title: formData.title, category: formData.category, notes: formData.notes }
        : formData.category === 'Credit Card'
        ? {
            title: formData.title,
            category: formData.category,
            cardNumber: formData.cardNumber,
            cardExpiry: formData.cardExpiry,
            cardCvv: formData.cardCvv,
            notes: formData.notes,
          }
        : formData
    onSave(entry as Omit<PasswordEntry, 'id' | 'createdAt' | 'updatedAt'>)
    onClose()
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          backgroundColor: 'rgba(255,255,255,0.06)',
          backdropFilter: 'blur(18px)',
        },
      }}
    >
      <form onSubmit={handleSubmit}>
        <DialogTitle sx={{ pb: 1.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 2 }}>
            <Typography variant="h6">
              {initialData ? 'Edit item' : 'New item'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {formData.category}
            </Typography>
          </Box>
        </DialogTitle>
        <Divider sx={{ mx: 3, opacity: 0.7 }} />
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, pt: 2 }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1.4fr 1fr' }, gap: 1.5 }}>
            <TextField
              label="Title"
              fullWidth
              required
              value={formData.title}
              onChange={handleChange('title')}
              autoFocus
            />
          <TextField
            select
            label="Category"
            fullWidth
            value={formData.category}
            onChange={handleCategoryChange}
          >
            {CATEGORIES.map((option) => (
              <MenuItem key={option} value={option}>
                {option}
              </MenuItem>
            ))}
          </TextField>
        </Box>

        {formData.category !== 'Note' && formData.category !== 'Credit Card' && (
          <TextField
            label="Username"
            fullWidth
            value={formData.username}
            onChange={handleChange('username')}
          />
        )}

        {formData.category !== 'Note' && formData.category !== 'Credit Card' && (
          <TextField
            label="Password"
            fullWidth
            type={showPassword ? 'text' : 'password'}
            value={formData.password}
            onChange={handleChange('password')}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowPassword(!showPassword)}
                    edge="end"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                  <IconButton
                    onClick={() => navigator.clipboard.writeText(formData.password)}
                    edge="end"
                    disabled={!formData.password}
                    sx={{ ml: 0.5 }}
                  >
                    <ContentCopy />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
        )}

        {formData.category !== 'Note' && formData.category !== 'Credit Card' && (
          <TextField
            label="URL"
            fullWidth
            value={formData.url}
            onChange={handleChange('url')}
          />
        )}

        {formData.category === 'Credit Card' && (
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1.4fr 1fr 0.8fr' }, gap: 1.5 }}>
            <TextField
              label="Card number"
              fullWidth
              value={formData.cardNumber}
              onChange={handleChange('cardNumber')}
              placeholder="1234 5678 9012 3456"
            />
            <TextField
              label="MM/YY"
              fullWidth
              value={formData.cardExpiry}
              onChange={handleChange('cardExpiry')}
              placeholder="08/29"
            />
            <TextField
              label="CVV"
              fullWidth
              value={formData.cardCvv}
              onChange={handleChange('cardCvv')}
              placeholder="123"
            />
          </Box>
        )}

        <TextField
          label="Notes"
          fullWidth
          multiline
          rows={3}
            value={formData.notes}
            onChange={handleChange('notes')}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, pt: 2 }}>
          <Button onClick={onClose} color="inherit" sx={{ borderRadius: 2.5, height: 40 }}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" sx={{ borderRadius: 2.5, height: 40 }}>
            Save
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
