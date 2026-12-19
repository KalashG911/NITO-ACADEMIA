import { Toolbar, IconButton, Box } from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import nitoWordmark from '../assets/nito-wordmark.png';

/**
 * Top header bar inside the collapsible sidebar drawer displaying the NITO wordmark and drawer toggle button.
 */
const DrawerHeader = ({ open, toggleDrawer }) => (
    <Toolbar
        sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: open ? 'space-between' : 'flex-end',
            px: [1.5],
        }}
    >
        {open && (
            <Box
                component="img"
                src={nitoWordmark}
                alt="NITO"
                sx={{
                    height: 22,
                    width: 'auto',
                    maxWidth: 150,
                    objectFit: 'contain',
                    display: 'block',
                }}
            />
        )}
        <IconButton onClick={toggleDrawer} aria-label="toggle drawer">
            <ChevronLeftIcon />
        </IconButton>
    </Toolbar>
);

export default DrawerHeader;
