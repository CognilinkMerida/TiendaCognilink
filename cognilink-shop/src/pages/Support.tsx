import { useState } from 'react';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Breadcrumbs,
  Button,
  Chip,
  Container,
  Link as MuiLink,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import { Link, useSearchParams } from 'react-router-dom';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import InstagramIcon from '@mui/icons-material/Instagram';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import CurrencyExchangeRoundedIcon from '@mui/icons-material/CurrencyExchangeRounded';
import VerifiedIcon from '@mui/icons-material/Verified';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import {
  buildWhatsAppChatUrl,
  FREE_SHIPPING_THRESHOLD,
  getWhatsAppNumber,
  STORE_EMAIL,
  STORE_INSTAGRAM_HANDLE,
  STORE_INSTAGRAM_URL,
} from '../lib/whatsapp';
import CourierLogos from '../components/CourierLogos';

const SUPPORT_WA_MESSAGE =
  'Hola equipo de Cognilink, necesito asesoría técnica o información sobre un producto.';

const FAQ_TOPICS = [
  {
    id: 'tecnico',
    title: 'Soporte Técnico 24/7 y asesoría de proyectos',
    summary: 'Te orientamos antes y después de tu compra sobre compatibilidad, pines y alimentación.',
    body: '¿Tienes dudas entre un ESP32-S3, ESP32-CAM o cómo dimensionar un BMS 3S/4S con celdas 18650? Escríbenos directo por WhatsApp. Te ayudamos a elegir los módulos correctos, confirmar voltajes de operación y resolver dudas técnicas de montaje sin compromiso.',
  },
  {
    id: 'envios',
    title: 'Envíos nacionales diarios y entregas personales',
    summary: `Despachos todos los días por Zoom, Tealca y MRW · Envío gratis desde $${FREE_SHIPPING_THRESHOLD} USD.`,
    body: `Realizamos despachos todos los días a todo el país mediante Zoom, Tealca y MRW, además de entregas personales acordadas en Mérida. Las compras iguales o superiores a $${FREE_SHIPPING_THRESHOLD} USD califican para envío nacional gratuito; en montos menores coordinamos contigo la modalidad más conveniente directo en WhatsApp.`,
  },
  {
    id: 'devoluciones',
    title: 'Equipos verificados, revisión y cambios',
    summary: 'Todos los módulos se revisan antes de despachar; reporta cualquier novedad al recibir.',
    body: 'Cada tarjeta de desarrollo, pantalla y módulo de potencia pasa por revisión física antes de salir de oficina. Si algún artículo llega con defecto de fábrica o daño atribuible al transporte, contáctanos de inmediato por WhatsApp o correo con fotos/video dentro de las primeras 48 horas tras recibir tu paquete para gestionar la revisión o reposición.',
  },
  {
    id: 'terminos',
    title: 'Términos de compra, pagos y tasa oficial BCV',
    summary: 'Precios expresados en USD y calculados siempre a la tasa oficial del BCV del día.',
    body: 'Todos los precios publicados en Cognilink se mantienen actualizados con la tasa oficial diaria del Banco Central de Venezuela (BCV). Al enviar tu ticket desde el carrito, confirmamos disponibilidad inmediata, total exacto en USD o bolívares y datos de pago (Pago Móvil, transferencia, Binance/USDT o efectivo USD) en el mismo chat.',
  },
  {
    id: 'privacidad',
    title: 'Política de privacidad y uso de datos',
    summary: 'No almacenamos tarjetas ni pedimos registros obligatorios en la web.',
    body: 'Tu carrito y lista de favoritos se guardan únicamente de forma local en tu navegador para tu comodidad. No solicitamos formularios previos en línea: tus datos de envío se comparten únicamente contigo de forma directa al concretar el pedido por WhatsApp o correo.',
  },
] as const;

function SupportFaqList({ initialTopic }: { initialTopic: string }) {
  const [expanded, setExpanded] = useState<string | false>(initialTopic);

  return (
    <Stack spacing={1.5}>
      {FAQ_TOPICS.map((topic) => {
        const isExpanded = expanded === topic.id;
        return (
          <Accordion
            key={topic.id}
            expanded={isExpanded}
            onChange={(_e, next) => setExpanded(next ? topic.id : false)}
            elevation={0}
            disableGutters
            sx={{
              borderRadius: '14px !important',
              border: isExpanded
                ? '1.5px solid rgba(0, 178, 169, 0.45)'
                : '1px solid rgba(11, 27, 61, 0.08)',
              bgcolor: '#FFFFFF',
              overflow: 'hidden',
              '&::before': { display: 'none' },
            }}
          >
            <AccordionSummary
              expandIcon={<ExpandMoreIcon sx={{ color: 'secondary.main' }} />}
              sx={{ px: { xs: 2, sm: 3 }, py: 1 }}
            >
              <Box>
                <Typography variant="subtitle1" color="primary.main" sx={{ fontWeight: 800 }}>
                  {topic.title}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                  {topic.summary}
                </Typography>
              </Box>
            </AccordionSummary>
            <AccordionDetails sx={{ px: { xs: 2, sm: 3 }, pb: 2.5, pt: 0 }}>
              <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                {topic.body}
              </Typography>
            </AccordionDetails>
          </Accordion>
        );
      })}
    </Stack>
  );
}

export default function Support() {
  const [searchParams] = useSearchParams();
  const temaParam = searchParams.get('tema') ?? 'tecnico';
  const validTopic = FAQ_TOPICS.some((t) => t.id === temaParam) ? temaParam : 'tecnico';

  const whatsappDigits = getWhatsAppNumber();
  const whatsappHelpUrl = buildWhatsAppChatUrl(SUPPORT_WA_MESSAGE);
  const formattedPhone = whatsappDigits.startsWith('58') && whatsappDigits.length === 12
    ? `+58 ${whatsappDigits.slice(2, 5)} ${whatsappDigits.slice(5)}`
    : `+${whatsappDigits}`;

  return (
    <Container maxWidth="xl" disableGutters>
      <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} sx={{ mb: 2 }}>
        <MuiLink
          component={Link}
          to="/"
          underline="hover"
          color="text.secondary"
          sx={{ fontSize: '0.85rem', fontWeight: 600 }}
        >
          Inicio
        </MuiLink>
        <Typography color="primary.main" sx={{ fontSize: '0.85rem', fontWeight: 700 }}>
          Soporte y Ayuda
        </Typography>
      </Breadcrumbs>

      {/* Hero */}
      <Paper
        elevation={0}
        sx={{
          position: 'relative',
          overflow: 'hidden',
          borderRadius: { xs: 3, md: 5 },
          p: { xs: 3, sm: 4.5, md: 6 },
          mb: 4,
          color: '#fff',
          background: 'linear-gradient(125deg, #050D1F 0%, #0B1B3D 58%, #102B5C 100%)',
          boxShadow: '0 24px 60px -28px rgba(11, 27, 61, 0.5)',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            top: '-30%',
            right: '-8%',
            width: 360,
            height: 360,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(0,178,169,0.22) 0%, transparent 70%)',
            filter: 'blur(40px)',
            pointerEvents: 'none',
          }}
        />

        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={3}
          sx={{ position: 'relative', justifyContent: 'space-between', alignItems: { xs: 'flex-start', md: 'center' } }}
        >
          <Box sx={{ maxWidth: 720 }}>
            <Chip
              icon={<SupportAgentIcon sx={{ fontSize: 16 }} />}
              label="SOPORTE TÉCNICO 24/7"
              size="small"
              sx={{
                mb: 2,
                bgcolor: 'rgba(0,178,169,0.16)',
                color: '#2DD4CB',
                border: '1px solid rgba(0,178,169,0.4)',
                fontWeight: 800,
                letterSpacing: '0.06em',
                '& .MuiChip-icon': { color: '#2DD4CB' },
              }}
            />
            <Typography
              variant="h2"
              sx={{
                color: '#fff',
                fontWeight: 800,
                fontSize: { xs: '1.85rem', sm: '2.4rem', md: '2.9rem' },
                lineHeight: 1.12,
                mb: 1.5,
              }}
            >
              Centro de Soporte y Atención Cognilink
            </Typography>
            <Typography sx={{ color: 'rgba(255,255,255,0.78)', fontSize: { xs: '0.95rem', md: '1.05rem' }, lineHeight: 1.65 }}>
              Resolvemos dudas técnicas sobre ESP32, sensores, pantallas o sistemas BMS, y coordinamos tus envíos diarios a toda Venezuela de forma directa.
            </Typography>
          </Box>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ flexShrink: 0, width: { xs: '100%', md: 'auto' } }}>
            <Button
              component="a"
              href={whatsappHelpUrl}
              target="_blank"
              rel="noopener noreferrer"
              variant="contained"
              size="large"
              startIcon={<WhatsAppIcon />}
              sx={{
                px: 3,
                py: 1.4,
                fontWeight: 800,
                whiteSpace: 'nowrap',
                background: 'linear-gradient(135deg, #128C7E 0%, #25D366 100%)',
                boxShadow: '0 10px 24px -8px rgba(37, 211, 102, 0.55)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #075E54 0%, #128C7E 100%)',
                },
              }}
            >
              Escribir por WhatsApp
            </Button>
            <Button
              component={Link}
              to="/productos"
              variant="outlined"
              size="large"
              endIcon={<ArrowForwardIcon />}
              sx={{
                px: 3,
                py: 1.4,
                fontWeight: 700,
                whiteSpace: 'nowrap',
                color: '#fff',
                borderColor: 'rgba(255,255,255,0.32)',
                '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.08)' },
              }}
            >
              Ver catálogo
            </Button>
          </Stack>
        </Stack>
      </Paper>

      {/* Canales de contacto y despachos */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'repeat(3, minmax(0, 1fr))' },
          gap: 3,
          mb: 5,
        }}
      >
        {/* WhatsApp */}
        <Paper
          elevation={0}
          sx={{
            p: 3,
            borderRadius: 4,
            border: '1px solid rgba(11,27,61,0.08)',
            bgcolor: '#fff',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 1.5 }}>
            <Box
              sx={{
                width: 46,
                height: 46,
                borderRadius: 2.5,
                bgcolor: 'rgba(37, 211, 102, 0.12)',
                color: '#128C7E',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <WhatsAppIcon />
            </Box>
            <Box>
              <Typography variant="h6" color="primary.main" sx={{ fontWeight: 800 }}>
                WhatsApp Directo
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                {formattedPhone}
              </Typography>
            </Box>
          </Stack>
          <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6, mb: 2.5, flexGrow: 1 }}>
            Asesoría técnica 24/7 para proyectos, confirmación inmediata de stock y coordinación directa de pagos y guías.
          </Typography>
          <Button
            component="a"
            href={whatsappHelpUrl}
            target="_blank"
            rel="noopener noreferrer"
            variant="outlined"
            color="secondary"
            startIcon={<WhatsAppIcon />}
            sx={{ fontWeight: 800, borderRadius: 2.5 }}
          >
            Abrir chat
          </Button>
        </Paper>

        {/* Correo y Horario */}
        <Paper
          elevation={0}
          sx={{
            p: 3,
            borderRadius: 4,
            border: '1px solid rgba(11,27,61,0.08)',
            bgcolor: '#fff',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 1.5 }}>
            <Box
              sx={{
                width: 46,
                height: 46,
                borderRadius: 2.5,
                bgcolor: 'rgba(0, 178, 169, 0.12)',
                color: 'secondary.dark',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <EmailOutlinedIcon />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="h6" color="primary.main" sx={{ fontWeight: 800 }}>
                Correo y Horarios
              </Typography>
              <Typography variant="caption" color="text.secondary" noWrap sx={{ fontWeight: 700, display: 'block' }}>
                {STORE_EMAIL}
              </Typography>
            </Box>
          </Stack>

          <Stack spacing={1} sx={{ mb: 2.5, flexGrow: 1 }}>
            <Stack direction="row" spacing={0.8} sx={{ alignItems: 'center' }}>
              <AccessTimeRoundedIcon sx={{ fontSize: 18, color: 'secondary.main' }} />
              <Typography variant="body2" color="primary.main" sx={{ fontWeight: 700 }}>
                Lun – Vie · 8:00 a.m. a 5:00 p.m.
              </Typography>
            </Stack>
            <Stack direction="row" spacing={0.8} sx={{ alignItems: 'center' }}>
              <CurrencyExchangeRoundedIcon sx={{ fontSize: 18, color: 'secondary.main' }} />
              <Typography variant="body2" color="text.secondary">
                Precios siempre calculados a tasa oficial BCV.
              </Typography>
            </Stack>
            <Stack direction="row" spacing={0.8} sx={{ alignItems: 'center' }}>
              <VerifiedIcon sx={{ fontSize: 18, color: 'secondary.main' }} />
              <Typography variant="body2" color="text.secondary">
                Cotizaciones empresariales y pedidos por volumen.
              </Typography>
            </Stack>
          </Stack>

          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
            <Button
              component="a"
              href={`mailto:${STORE_EMAIL}`}
              variant="outlined"
              startIcon={<EmailOutlinedIcon />}
              sx={{ fontWeight: 800, borderRadius: 2.5, flexGrow: 1 }}
            >
              Correo
            </Button>
            <Button
              component="a"
              href={STORE_INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              variant="outlined"
              color="secondary"
              startIcon={<InstagramIcon />}
              sx={{ fontWeight: 800, borderRadius: 2.5, flexGrow: 1 }}
            >
              {STORE_INSTAGRAM_HANDLE}
            </Button>
          </Stack>
        </Paper>

        {/* Envíos diarios */}
        <Paper
          elevation={0}
          sx={{
            p: 3,
            borderRadius: 4,
            border: '1px solid rgba(11,27,61,0.08)',
            bgcolor: '#fff',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <Box>
            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 1.5 }}>
              <Box
                sx={{
                  width: 46,
                  height: 46,
                  borderRadius: 2.5,
                  bgcolor: 'rgba(11, 27, 61, 0.08)',
                  color: 'primary.main',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <LocalShippingIcon />
              </Box>
              <Box>
                <Typography variant="h6" color="primary.main" sx={{ fontWeight: 800 }}>
                  Envíos diarios
                </Typography>
                <Typography variant="caption" color="secondary.dark" sx={{ fontWeight: 800 }}>
                  Gratis a partir de ${FREE_SHIPPING_THRESHOLD} USD
                </Typography>
              </Box>
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6, mb: 2 }}>
              Despachamos todos los días a nivel nacional y realizamos entregas personales en Mérida.
            </Typography>
          </Box>
          <CourierLogos size="sm" />
        </Paper>
      </Box>

      {/* Preguntas frecuentes y políticas */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" color="primary.main" sx={{ fontWeight: 800, mb: 0.8, fontSize: { xs: '1.5rem', md: '2rem' } }}>
          Preguntas frecuentes y políticas
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          Todo lo que necesitas saber sobre soporte técnico, envíos, tasa BCV y revisión de equipos.
        </Typography>

        <SupportFaqList key={validTopic} initialTopic={validTopic} />
      </Box>
    </Container>
  );
}
