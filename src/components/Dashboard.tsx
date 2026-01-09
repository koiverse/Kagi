import { useState, useMemo, useRef } from 'react'
import { v4 as uuidv4 } from 'uuid'
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  IconButton,
  TextField,
  InputAdornment,
  Button,
  Paper,
  Grid as Grid,
  Chip,
  Menu,
  MenuItem,
  Divider,
  Select,
  SelectChangeEvent,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Radio,
  RadioGroup,
  FormControlLabel,
  Alert,
  Avatar,
} from '@mui/material'
import {
  Search,
  Add,
  Lock,
  VpnKey,
  CreditCard,
  Note,
  Person,
  MoreVert,
  ContentCopy,
  OpenInNew,
  GridView,
  ViewList,
  Visibility,
  VisibilityOff,
  FileUpload,
  FileDownload,
  DeleteForever,
  GitHub,
  Language,
} from '@mui/icons-material'
import { useVaultStore } from '../store/vaultStore'
import type { PasswordEntry } from '../store/vaultStore'
import { PasswordDialog } from './PasswordDialog'
import { LoadingOverlay } from './LoadingOverlay'

const DRAWER_WIDTH = 240
const TITLEBAR_HEIGHT = 32
const HEADER_HEIGHT = 64
const TOP_OFFSET = TITLEBAR_HEIGHT + HEADER_HEIGHT
const TOP_SPACING = TOP_OFFSET / 8
const APP_NAME = 'Kagi'
const AUTHOR_NAME = 'Koiverse'
const GITHUB_URL = 'https://github.com/koiverse/kagi'
const WEBSITE_URL = 'https://koiiverse.cloud'

export const Dashboard = () => {
  const { vault, lock, addEntry, updateEntry, deleteEntry, purgeVault, purgeAll } = useVaultStore()
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<PasswordEntry | undefined>(undefined)
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [menuItem, setMenuItem] = useState<PasswordEntry | null>(null)
  const [sortBy, setSortBy] = useState<'recent' | 'title' | 'category'>('recent')
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [detailsItem, setDetailsItem] = useState<PasswordEntry | null>(null)
  const [showDetailPassword, setShowDetailPassword] = useState(false)
  const [showDetailCardNumber, setShowDetailCardNumber] = useState(false)
  const [showDetailCvv, setShowDetailCvv] = useState(false)
  const importInputRef = useRef<HTMLInputElement>(null)
  const [isPurgeOpen, setIsPurgeOpen] = useState(false)
  const [purgeMode, setPurgeMode] = useState<'vault' | 'all'>('vault')
  const [busy, setBusy] = useState(false)
  const [busyMessage, setBusyMessage] = useState('Working…')
  const categoryOptions = useMemo(() => ['Login', 'Credit Card', 'Note', 'Identity'], [])
  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>()
    for (const c of categoryOptions) map.set(c, 0)
    for (const item of vault) {
      const key = item.category || 'Login'
      map.set(key, (map.get(key) || 0) + 1)
    }
    return map
  }, [vault, categoryOptions])

  const filteredVault = useMemo(() => {
    return vault.filter((item) => {
      const matchesCategory = selectedCategory ? item.category === selectedCategory : true
      const query = searchQuery.trim().toLowerCase()
      const matchesSearch = query.length
        ? item.title.toLowerCase().includes(query) || item.username?.toLowerCase().includes(query)
        : true
      return matchesCategory && matchesSearch
    })
  }, [vault, selectedCategory, searchQuery])
  const sortedVault = useMemo(() => {
    const copy = [...filteredVault]
    if (sortBy === 'recent') {
      copy.sort((a, b) => b.updatedAt - a.updatedAt)
    } else if (sortBy === 'title') {
      copy.sort((a, b) => a.title.localeCompare(b.title))
    } else if (sortBy === 'category') {
      copy.sort((a, b) => (a.category || '').localeCompare(b.category || '') || a.title.localeCompare(b.title))
    }
    return copy
  }, [filteredVault, sortBy])

  const handleAdd = () => {
    setEditingItem(undefined)
    setIsDialogOpen(true)
  }

  const handleEdit = (item: PasswordEntry) => {
    setEditingItem(item)
    setIsDialogOpen(true)
    handleMenuClose()
  }

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this item?')) {
      setBusyMessage('Deleting item')
      setBusy(true)
      await deleteEntry(id)
      setBusy(false)
    }
    handleMenuClose()
  }

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>, item: PasswordEntry) => {
    setAnchorEl(event.currentTarget)
    setMenuItem(item)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
    setMenuItem(null)
  }

  const handleSave = async (data: Omit<PasswordEntry, 'id' | 'createdAt' | 'updatedAt'>) => {
    setBusyMessage(editingItem ? 'Updating item' : 'Adding item')
    setBusy(true)
    if (editingItem) {
      await updateEntry(editingItem.id, data)
    } else {
      await addEntry(data)
    }
    setBusy(false)
  }

  const getIcon = (category?: string) => {
    switch (category) {
      case 'Login': return <VpnKey />
      case 'Credit Card': return <CreditCard />
      case 'Note': return <Note />
      case 'Identity': return <Person />
      default: return <VpnKey />
    }
  }
  const formatDate = (ts: number) => {
    const d = new Date(ts)
    return `${d.toLocaleDateString()} ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
  }

  const splitCSV = (text: string) => {
    const rows: string[][] = []
    let field = ''
    let row: string[] = []
    let inQuotes = false
    for (let i = 0; i < text.length; i++) {
      const ch = text[i]
      if (ch === '"') {
        if (inQuotes && text[i + 1] === '"') {
          field += '"'
          i++
        } else {
          inQuotes = !inQuotes
        }
      } else if (ch === ',' && !inQuotes) {
        row.push(field)
        field = ''
      } else if ((ch === '\n' || ch === '\r') && !inQuotes) {
        if (field.length > 0 || row.length > 0) {
          row.push(field)
          rows.push(row)
          row = []
          field = ''
        }
      } else {
        field += ch
      }
    }
    if (field.length > 0 || row.length > 0) {
      row.push(field)
      rows.push(row)
    }
    return rows
  }

  const parseBrowserCSV = (text: string) => {
    const rows = splitCSV(text).filter((r) => r.length > 0 && r.some((c) => c.trim().length > 0))
    if (rows.length === 0) return []
    const header = rows[0].map((h) => h.trim().toLowerCase())
    const idx = (names: string[]) => {
      for (const n of names) {
        const i = header.indexOf(n)
        if (i !== -1) return i
      }
      return -1
    }
    const iTitle = idx(['name', 'title', 'site', 'label'])
    const iUrl = idx(['url', 'website', 'address', 'link'])
    const iUser = idx(['username', 'user', 'login', 'email'])
    const iPass = idx(['password', 'pass', 'pwd'])
    const iNotes = idx(['notes', 'note'])
    const iCategory = idx(['category', 'type'])
    const result: Array<Omit<PasswordEntry, 'id' | 'createdAt' | 'updatedAt'>> = []
    for (let r = 1; r < rows.length; r++) {
      const cols = rows[r]
      const title = iTitle >= 0 ? cols[iTitle]?.trim() : ''
      const url = iUrl >= 0 ? cols[iUrl]?.trim() : ''
      const username = iUser >= 0 ? cols[iUser]?.trim() : ''
      const password = iPass >= 0 ? cols[iPass]?.trim() : ''
      const notes = iNotes >= 0 ? cols[iNotes]?.trim() : ''
      const category = iCategory >= 0 ? cols[iCategory]?.trim() : 'Login'
      const derivedTitle = title || (url ? (() => { try { return new URL(url.startsWith('http') ? url : `https://${url}`).hostname } catch { return url } })() : 'Login')
      result.push({ title: derivedTitle, url, username, password, notes, category })
    }
    return result.filter((e) => e.title)
  }

  const exportCSV = () => {
    setBusyMessage('Exporting CSV')
    setBusy(true)
    const header = ['name', 'url', 'username', 'password', 'notes', 'category']
    const lines = [header.join(',')]
    for (const item of vault) {
      const cols = [
        item.title || '',
        item.url || '',
        item.username || '',
        item.password || '',
        item.notes || '',
        item.category || 'Login',
      ].map((v) => {
        const s = String(v ?? '')
        const needsQuotes = s.includes(',') || s.includes('"') || s.includes('\n') || s.includes('\r')
        const escaped = s.replace(/"/g, '""')
        return needsQuotes ? `"${escaped}"` : escaped
      })
      lines.push(cols.join(','))
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'kagi-export.csv'
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
    setBusy(false)
  }

  const handleImportClick = () => {
    importInputRef.current?.click()
  }

  const handleImportChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const text = await file.text()
    setBusyMessage('Importing CSV')
    setBusy(true)
    const imported = parseBrowserCSV(text)
    const { masterPassword } = useVaultStore.getState()
    if (!masterPassword) return
    const keyOf = (x: Omit<PasswordEntry, 'id' | 'createdAt' | 'updatedAt'>) =>
      `${(x.title || '').toLowerCase()}|${(x.username || '').toLowerCase()}|${(x.url || '').toLowerCase()}`
    const existingKeys = new Set(
      vault.map((v) => `${(v.title || '').toLowerCase()}|${(v.username || '').toLowerCase()}|${(v.url || '').toLowerCase()}`)
    )
    const toAdd = imported.filter((x) => !existingKeys.has(keyOf(x))).map((x) => ({
      ...x,
      id: uuidv4(),
      createdAt: Date.now(),
      updatedAt: Date.now(),
    })) as PasswordEntry[]
    if (toAdd.length === 0) {
      e.target.value = ''
      return
    }
    const newVault = [...vault, ...toAdd]
    await window.electronAPI.saveVault(masterPassword, newVault)
    useVaultStore.setState({ vault: newVault })
    e.target.value = ''
    setBusy(false)
  }

  return (
    <Box sx={{ display: 'flex', height: '100vh' }}>
      <Paper
        elevation={0}
        sx={(theme) => ({
          position: 'fixed',
          top: TITLEBAR_HEIGHT,
          left: 0,
          right: 0,
          height: HEADER_HEIGHT,
          display: 'flex',
          alignItems: 'center',
          borderRadius: 0,
          gap: 1.5,
          padding: 4,
          px: 2,
          zIndex: theme.zIndex.drawer + 1,
          borderBottom: `1px solid ${theme.palette.divider}`,
          backdropFilter: 'blur(16px)',
          backgroundColor: theme.palette.mode === 'dark' ? 'rgba(20,22,26,0.72)' : 'rgba(255,255,255,0.92)',
        })}
      >
        <Typography variant="h4" noWrap component="div" sx={{ flexGrow: 1 }}>
          Kagi
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={handleAdd}
            sx={{ height: 36, borderRadius: 2.5 }}
          >
            New
          </Button>
          <Button
            variant="outlined"
            startIcon={<FileUpload />}
            onClick={handleImportClick}
            sx={{ height: 36, borderRadius: 2.5 }}
          >
            Import CSV
          </Button>
          <Button
            variant="outlined"
            startIcon={<FileDownload />}
            onClick={exportCSV}
            sx={{ height: 36, borderRadius: 2.5 }}
          >
            Export CSV
          </Button>
          <Button
            variant="outlined"
            color="error"
            startIcon={<DeleteForever />}
            onClick={() => setIsPurgeOpen(true)}
            sx={{ height: 36, borderRadius: 2.5 }}
          >
            Purge
          </Button>
          <IconButton color="inherit" onClick={lock}>
            <Lock />
          </IconButton>
          <input
            type="file"
            accept=".csv,text/csv"
            ref={importInputRef}
            onChange={handleImportChange}
            style={{ display: 'none' }}
          />
        </Box>
      </Paper>
      
      <LoadingOverlay open={busy} message={busyMessage} />
      
      <Drawer
        variant="permanent"
        sx={{
          width: DRAWER_WIDTH,
          flexShrink: 0,
          [`& .MuiDrawer-paper`]: {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
            top: TOP_OFFSET,
            height: `calc(100vh - ${TOP_OFFSET}px)`,
            display: 'flex',
            flexDirection: 'column',
            px: 0,
          },
        }}
      >
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
          <Box sx={{ overflow: 'auto', mt: 2, pb: 2, flexGrow: 1 }}>
            <List>
              <ListItem disablePadding>
                <ListItemButton selected={selectedCategory === null} onClick={() => setSelectedCategory(null)}>
                  <ListItemIcon><VpnKey /></ListItemIcon>
                  <ListItemText primary="All Items" />
                </ListItemButton>
              </ListItem>
              <Divider sx={{ my: 1, mx: 2 }} />
              {categoryOptions.map((text) => (
                <ListItem key={text} disablePadding>
                  <ListItemButton selected={selectedCategory === text} onClick={() => setSelectedCategory(text)}>
                    <ListItemIcon>{getIcon(text)}</ListItemIcon>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                          <Typography>{text}</Typography>
                          <Chip label={categoryCounts.get(text) || 0} size="small" sx={{ borderRadius: 1.5 }} />
                        </Box>
                      }
                    />
                  </ListItemButton>
                </ListItem>
              ))}
            </List>
          </Box>
          <Box sx={(t) => ({
            borderTop: `1px solid ${t.palette.divider}`,
            p: 2,
            backgroundColor: t.palette.mode === 'dark' ? 'rgba(20,22,26,0.68)' : 'rgba(255,255,255,0.86)',
            backdropFilter: 'blur(16px)',
          })}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Avatar src="/icon.png" alt="Kagi" sx={{ width: 32, height: 32, bgcolor: 'transparent' }} />
              <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                <Typography variant="subtitle2" noWrap>{APP_NAME}</Typography>
                <Typography variant="caption" color="text.secondary" noWrap>{AUTHOR_NAME}</Typography>
              </Box>
            </Box>
            <Box sx={{ display: 'flex', gap: 1.5, mt: 1.5 }}>
              <Button
                variant="outlined"
                size="small"
                startIcon={<GitHub />}
                onClick={() => window.open(GITHUB_URL, '_blank')}
                sx={{ flex: 1, borderRadius: 2.5, height: 34 }}
              >
                Github
              </Button>
              <Button
                variant="outlined"
                size="small"
                startIcon={<Language />}
                onClick={() => window.open(WEBSITE_URL, '_blank')}
                sx={{ flex: 1, borderRadius: 2.5, height: 34 }}
              >
                Website
              </Button>
            </Box>
          </Box>
        </Box>
      </Drawer>
      
      <Box component="main" sx={{ flexGrow: 1, p: 3, mt: TOP_SPACING, overflow: 'auto' }}>
        <Box sx={{ display: 'flex', mb: 2, gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
          <TextField
            fullWidth
            placeholder="Search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              ),
            }}
            sx={{ maxWidth: 560 }}
          />
          <Select
            value={sortBy}
            onChange={(e: SelectChangeEvent) => setSortBy(e.target.value as 'recent' | 'title' | 'category')}
            size="small"
            sx={{ minWidth: 160 }}
          >
            <MenuItem value="recent">Recently updated</MenuItem>
            <MenuItem value="title">Title A–Z</MenuItem>
            <MenuItem value="category">Category</MenuItem>
          </Select>
          <Box sx={{ display: 'flex', gap: 1, ml: 'auto' }}>
            <IconButton
              color={view === 'grid' ? 'primary' : 'default'}
              onClick={() => setView('grid')}
              aria-label="Grid view"
            >
              <GridView />
            </IconButton>
            <IconButton
              color={view === 'list' ? 'primary' : 'default'}
              onClick={() => setView('list')}
              aria-label="List view"
            >
              <ViewList />
            </IconButton>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
          <Chip
            label="All"
            color={selectedCategory === null ? 'primary' : 'default'}
            onClick={() => setSelectedCategory(null)}
            sx={{ borderRadius: 1.5 }}
          />
          {categoryOptions.map((c) => (
            <Chip
              key={c}
              label={`${c} • ${categoryCounts.get(c) || 0}`}
              color={selectedCategory === c ? 'primary' : 'default'}
              onClick={() => setSelectedCategory(c)}
              sx={{ borderRadius: 1.5 }}
            />
          ))}
        </Box>

        {sortedVault.length === 0 ? (
          <Box sx={{ display: 'grid', placeItems: 'center', height: '60vh' }}>
            <Paper sx={{ p: 4, borderRadius: 4, textAlign: 'center', minWidth: 360 }}>
              <Typography variant="h6">No items</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1, mb: 2 }}>
                Create your first item to get started.
              </Typography>
              <Button variant="contained" startIcon={<Add />} onClick={handleAdd}>
                New item
              </Button>
            </Paper>
          </Box>
        ) : view === 'grid' ? (
          <Grid container spacing={2}>
            {sortedVault.map((item) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={item.id}>
                <Paper
                  sx={{
                    p: 2,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 1,
                    position: 'relative',
                    backgroundColor: 'rgba(255,255,255,0.06)',
                    backdropFilter: 'blur(16px)',
                    transition: 'transform 0.16s ease, box-shadow 0.16s ease',
                    '&:hover': { transform: 'translateY(-2px)' },
                    cursor: 'pointer',
                  }}
                  onClick={() => setDetailsItem(item)}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box sx={{ color: 'primary.main', display: 'grid', placeItems: 'center' }}>{getIcon(item.category)}</Box>
                      <Typography variant="h6" noWrap sx={{ maxWidth: 240 }}>
                        {item.title}
                      </Typography>
                    </Box>
                    <IconButton size="small" onClick={(e) => { e.stopPropagation(); handleMenuClick(e, item) }}>
                      <MoreVert />
                    </IconButton>
                  </Box>
                  {item.username && (
                    <Typography variant="body2" color="text.secondary" noWrap>
                      {item.username}
                    </Typography>
                  )}
                  <Box sx={{ display: 'flex', gap: 1, mt: 1, flexWrap: 'wrap' }}>
                    {item.password && (
                      <Chip
                        size="small"
                        icon={<ContentCopy fontSize="small" />}
                        label="Copy password"
                        onClick={() => navigator.clipboard.writeText(item.password!)}
                        clickable
                      />
                    )}
                    {item.url && (
                      <Chip
                        size="small"
                        icon={<OpenInNew fontSize="small" />}
                        label="Open"
                        onClick={() =>
                          window.open(item.url?.startsWith('http') ? item.url : `https://${item.url}`, '_blank')
                        }
                        clickable
                      />
                    )}
                  </Box>
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
                    Updated {formatDate(item.updatedAt)}
                  </Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
        ) : (
          <Paper sx={{ overflow: 'hidden' }}>
            <List>
              {sortedVault.map((item) => (
                <ListItem
                  key={item.id}
                  secondaryAction={
                    <IconButton edge="end" onClick={(e) => handleMenuClick(e as unknown as React.MouseEvent<HTMLElement>, item)}>
                      <MoreVert />
                    </IconButton>
                  }
                  onClick={() => setDetailsItem(item)}
                  sx={{ cursor: 'pointer' }}
                >
                  <ListItemIcon sx={{ color: 'primary.main' }}>{getIcon(item.category)}</ListItemIcon>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
                        <Typography variant="body1">{item.title}</Typography>
                        {item.category === 'Credit Card' && item.cardNumber ? (
                          <Typography variant="caption" color="text.secondary" noWrap>
                            {'•••• ' + (item.cardNumber.replace(/\s+/g, '').slice(-4) || '')}
                          </Typography>
                        ) : item.username ? (
                          <Typography variant="caption" color="text.secondary" noWrap>
                            {item.username}
                          </Typography>
                        ) : null}
                      </Box>
                    }
                    secondary={
                      <Typography variant="caption" color="text.secondary">
                        Updated {formatDate(item.updatedAt)}
                      </Typography>
                    }
                  />
                </ListItem>
              ))}
            </List>
          </Paper>
        )}
      </Box>

      <PasswordDialog
        key={`${editingItem?.id ?? 'new'}:${isDialogOpen ? '1' : '0'}`}
        open={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onSave={handleSave}
        initialData={editingItem}
      />
      
      <Dialog open={isPurgeOpen} onClose={() => setIsPurgeOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Purge Vault</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>
          <Alert severity="error">This action is irreversible.</Alert>
          <RadioGroup
            value={purgeMode}
            onChange={(e) => setPurgeMode(e.target.value as 'vault' | 'all')}
          >
            <FormControlLabel value="vault" control={<Radio />} label="Purge Vault (erase all items, keep master password)" />
            <FormControlLabel value="all" control={<Radio />} label="Purge All (erase items and master password, reset app)" />
          </RadioGroup>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsPurgeOpen(false)}>Cancel</Button>
          <Button
            color="error"
            variant="contained"
            onClick={async () => {
              if (purgeMode === 'vault') {
                setBusyMessage('Purging vault')
                setBusy(true)
                await purgeVault()
              } else {
                setBusyMessage('Purging all')
                setBusy(true)
                await purgeAll()
              }
              setBusy(false)
              setIsPurgeOpen(false)
            }}
          >
            Purge
          </Button>
        </DialogActions>
      </Dialog>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => menuItem && handleEdit(menuItem)}>Edit</MenuItem>
        <MenuItem onClick={() => menuItem && handleDelete(menuItem.id)} sx={{ color: 'error.main' }}>Delete</MenuItem>
      </Menu>
      <Drawer
        anchor="right"
        open={Boolean(detailsItem)}
        onClose={() => { setDetailsItem(null); setShowDetailPassword(false) }}
        sx={{
          [`& .MuiDrawer-paper`]: {
            width: 380,
            top: TOP_OFFSET,
            borderLeftStyle: 'solid',
          },
        }}
      >
        {detailsItem && (
          <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Box sx={{ color: 'primary.main' }}>{getIcon(detailsItem.category)}</Box>
              <Typography variant="h6" sx={{ flexGrow: 1 }}>
                {detailsItem.title}
              </Typography>
              <Button
                size="small"
                onClick={() => {
                  setEditingItem(detailsItem)
                  setIsDialogOpen(true)
                }}
              >
                Edit
              </Button>
            </Box>
            {detailsItem.username && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="body2" sx={{ minWidth: 78 }}>Username</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1 }} noWrap>
                  {detailsItem.username}
                </Typography>
                <IconButton size="small" onClick={() => navigator.clipboard.writeText(detailsItem.username || '')}>
                  <ContentCopy fontSize="small" />
                </IconButton>
              </Box>
            )}
            {detailsItem.category === 'Credit Card' && detailsItem.cardNumber && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="body2" sx={{ minWidth: 78 }}>Card number</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1 }} noWrap>
                  {showDetailCardNumber ? detailsItem.cardNumber : '•••• •••• •••• ' + detailsItem.cardNumber.replace(/\s+/g, '').slice(-4)}
                </Typography>
                <IconButton size="small" onClick={() => setShowDetailCardNumber((v) => !v)}>
                  {showDetailCardNumber ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                </IconButton>
                <IconButton size="small" onClick={() => navigator.clipboard.writeText(detailsItem.cardNumber || '')}>
                  <ContentCopy fontSize="small" />
                </IconButton>
              </Box>
            )}
            {detailsItem.password && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="body2" sx={{ minWidth: 78 }}>Password</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1 }} noWrap>
                  {showDetailPassword ? detailsItem.password : '••••••••'}
                </Typography>
                <IconButton size="small" onClick={() => setShowDetailPassword((v) => !v)}>
                  {showDetailPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                </IconButton>
                <IconButton size="small" onClick={() => navigator.clipboard.writeText(detailsItem.password || '')}>
                  <ContentCopy fontSize="small" />
                </IconButton>
              </Box>
            )}
            {detailsItem.category === 'Credit Card' && detailsItem.cardExpiry && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="body2" sx={{ minWidth: 78 }}>MM/YY</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1 }} noWrap>
                  {detailsItem.cardExpiry}
                </Typography>
              </Box>
            )}
            {detailsItem.category === 'Credit Card' && detailsItem.cardCvv && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="body2" sx={{ minWidth: 78 }}>CVV</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1 }} noWrap>
                  {showDetailCvv ? detailsItem.cardCvv : '•••'}
                </Typography>
                <IconButton size="small" onClick={() => setShowDetailCvv((v) => !v)}>
                  {showDetailCvv ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                </IconButton>
                <IconButton size="small" onClick={() => navigator.clipboard.writeText(detailsItem.cardCvv || '')}>
                  <ContentCopy fontSize="small" />
                </IconButton>
              </Box>
            )}
            {detailsItem.url && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="body2" sx={{ minWidth: 78 }}>URL</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ flexGrow: 1 }} noWrap>
                  {detailsItem.url}
                </Typography>
                <IconButton
                  size="small"
                  onClick={() =>
                    window.open(
                      detailsItem.url?.startsWith('http') ? detailsItem.url : `https://${detailsItem.url}`,
                      '_blank'
                    )
                  }
                >
                  <OpenInNew fontSize="small" />
                </IconButton>
              </Box>
            )}
            <Divider sx={{ my: 1 }} />
            <Typography variant="body2">Notes</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'pre-wrap' }}>
              {detailsItem.notes || '—'}
            </Typography>
            <Divider sx={{ my: 1 }} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="caption" color="text.secondary">Created {formatDate(detailsItem.createdAt)}</Typography>
              <Typography variant="caption" color="text.secondary">Updated {formatDate(detailsItem.updatedAt)}</Typography>
            </Box>
          </Box>
        )}
      </Drawer>
    </Box>
  )
}
