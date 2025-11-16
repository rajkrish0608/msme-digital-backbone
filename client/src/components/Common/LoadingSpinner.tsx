import { Box, CircularProgress } from '@mui/material';

interface LoadingSpinnerProps {
    size?: number;
    fullScreen?: boolean;
}

export default function LoadingSpinner({ size = 40, fullScreen = false }: LoadingSpinnerProps) {
    return (
        <Box
            sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: fullScreen ? '100vh' : '200px',
            }}
        >
            <CircularProgress size={size} />
        </Box>
    );
}
