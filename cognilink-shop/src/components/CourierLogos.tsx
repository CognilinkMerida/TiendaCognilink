import { Box } from '@mui/material';
import type { SxProps, Theme } from '@mui/material';
import zoomLogo from '../assets/couriers/zoom.jpg';
import tealcaLogo from '../assets/couriers/tealca.webp';
import mrwLogo from '../assets/couriers/mrw.jpg';

const COURIER_LOGOS = [
  { name: 'Zoom', src: zoomLogo, alt: 'Envíos por Zoom', scale: 1.06 },
  { name: 'Tealca', src: tealcaLogo, alt: 'Envíos por Tealca', scale: 0.96 },
  { name: 'MRW', src: mrwLogo, alt: 'Envíos por MRW Venezuela', scale: 1.18 },
] as const;

interface CourierLogosProps {
  size?: 'sm' | 'md';
  sx?: SxProps<Theme>;
}

export default function CourierLogos({ size = 'sm', sx }: CourierLogosProps) {
  const tileHeight = size === 'sm' ? { xs: 52, sm: 58 } : { xs: 58, sm: 68 };

  return (
    <Box
      sx={[
        {
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          gap: size === 'sm' ? 1 : 1.5,
          width: '100%',
        },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
    >
      {COURIER_LOGOS.map((courier) => (
        <Box
          key={courier.name}
          title={courier.name}
          sx={{
            height: tileHeight,
            bgcolor: '#FFFFFF',
            border: '1px solid rgba(11, 27, 61, 0.10)',
            borderRadius: 2.5,
            px: size === 'sm' ? 1 : 1.5,
            py: 0.75,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            boxShadow: '0 4px 12px -8px rgba(11, 27, 61, 0.18)',
            transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
            '@media (hover: hover)': {
              '&:hover': {
                borderColor: 'rgba(0, 178, 169, 0.45)',
                boxShadow: '0 8px 18px -10px rgba(0, 178, 169, 0.35)',
              },
            },
          }}
        >
          <Box
            component="img"
            src={courier.src}
            alt={courier.alt}
            loading="lazy"
            sx={{
              maxWidth: '100%',
              maxHeight: '100%',
              width: 'auto',
              height: 'auto',
              objectFit: 'contain',
              transform: `scale(${courier.scale})`,
              userSelect: 'none',
            }}
          />
        </Box>
      ))}
    </Box>
  );
}
