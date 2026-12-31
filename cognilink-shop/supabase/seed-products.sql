-- Ejecutar en Supabase > SQL Editor después de schema.sql y admin-schema.sql
-- Carga los 23 productos de Entrepreneur con sus SKUs, precios (USD) y existencias reales de Mercado Libre.

insert into public.products (
  sku, name, slug, description, category, brand,
  price, cost_price, compare_at_price, image_url, stock, units_sold,
  rating, review_count, is_featured, is_bestseller, is_new, is_active
) values
  (
    'MLV-779854723',
    'Módulo ESP32-S3-WROOM-1 N16R8 Dual-Core (Pines Soldados)',
    'modulo-esp32-s3-wroom-1-n16r8-dual-core',
    'Placa de desarrollo de alto rendimiento basada en el SoC ESP32-S3 Dual-Core Xtensa LX7 hasta 240 MHz con aceleración hardware para IA/TinyML, 16 MB Flash Quad SPI, 8 MB PSRAM Octal SPI, puerto USB Tipo-C, Wi-Fi 2.4 GHz, Bluetooth 5.0 LE, slot MicroSD y headers soldados de fábrica.',
    'Microcontroladores',
    'Espressif',
    19.00, null, null, '/products/esp32-s3-n16r8.jpeg', 46, 0,
    4.9, 28, true, true, true, true
  ),
  (
    'MLV-1026780480',
    'ESP32-CAM con Cámara OV5640 (5MP) + Base Programadora USB',
    'tarjeta-esp32-cam-camara-ov5640-5mp',
    'Tarjeta de desarrollo ESP32 Dual-Core 240 MHz con Wi-Fi + Bluetooth, equipada con cámara OV5640 de 5 MP e interfaz DVP, ranura MicroSD y base programadora USB incluida (MB). Ideal para visión por computador, monitoreo IoT y streaming MJPEG.',
    'Microcontroladores',
    'Espressif',
    22.00, null, null, '/products/esp32-cam-ov5640.jpeg', 33, 0,
    4.9, 24, true, true, false, true
  ),
  (
    'MLV-783626453',
    'Placa Desarrollo ESP32-C3 SuperMini WiFi + BLE 5.0 USB-C',
    'esp32-c3-supermini-wifi-ble-usb-c',
    'Tarjeta ultracompacta (22.52 x 18 mm) con procesador RISC-V 32-bit hasta 160 MHz, 4 MB Flash, antena cerámica integrada, Wi-Fi 2.4 GHz, Bluetooth 5.0 LE, USB Tipo-C nativo, 11 GPIOs y 2 tiras de pines macho incluidas.',
    'Microcontroladores',
    'Espressif',
    5.99, null, null, '/products/esp32-c3-supermini.jpeg', 45, 0,
    4.8, 19, true, false, true, true
  ),
  (
    'MLV-783639167',
    'Placa Raspberry Pi Pico RP2040 Dual-Core 2MB Flash',
    'raspberry-pi-pico-rp2040-dual-core',
    'Microcontrolador RP2040 Dual-Core ARM Cortex-M0+ hasta 133 MHz, 2 MB Flash QSPI, 264 KB SRAM, 26 GPIOs de 3.3V y 8 máquinas de estado PIO. Compatible con MicroPython, CircuitPython, C/C++ y Arduino IDE; incluye tiras de pines.',
    'Microcontroladores',
    'Raspberry Pi',
    5.99, null, null, '/products/raspberry-pi-pico.jpeg', 20, 0,
    4.9, 21, false, true, false, true
  ),
  (
    'MLV-779861267',
    'Combo ESP32 2 en 1: ESP32-S3 N16R8 + ESP32-CAM 5MP',
    'combo-esp32-2-en-1-s3-n16r8-cam-5mp',
    'Combo ideal para proyectos IoT y visión artificial: incluye 1 módulo ESP32-S3 N16R8 (16 MB Flash / 8 MB PSRAM, pines soldados) + 1 tarjeta ESP32-CAM OV5640 de 5 MP con su base programadora USB.',
    'Packs y Combos',
    'Espressif',
    36.00, null, null, '/products/combo-esp32-2en1.jpeg', 47, 0,
    5.0, 12, true, false, true, true
  ),
  (
    'MLV-779861189',
    'Pack x2 ESP32-CAM OV5640 5MP + 2 Bases USB Programadoras',
    'pack-x2-esp32-cam-ov5640-5mp',
    'Paquete de 2 tarjetas ESP32-CAM Dual-Core 240 MHz con cámara OV5640 de 5 MP, Wi-Fi + Bluetooth y 2 bases programadoras USB incluidas para despliegue multi-cámara IoT.',
    'Packs y Combos',
    'Espressif',
    40.00, null, null, '/products/pack-x2-esp32-cam.jpeg', 22, 0,
    4.9, 9, false, false, true, true
  ),
  (
    'MLV-1025480954',
    'Pack x2 Módulo ESP32-S3 N16R8 16MB/8MB Pines Soldados',
    'pack-x2-modulo-esp32-s3-n16r8',
    'Paquete de 2 placas ESP32-S3 N16R8 con 16 MB Flash, 8 MB PSRAM, doble puerto USB-C (1 USB OTG y 1 COM), LED RGB integrado y pines soldados de fábrica listos para protoboard.',
    'Packs y Combos',
    'Espressif',
    35.00, null, null, '/products/pack-x2-esp32-s3.jpeg', 47, 0,
    4.9, 11, false, false, true, true
  ),
  (
    'MLV-783639277',
    'Kit Iniciación Arduino UNO R3 + Protoboard MB-102 + Sensores',
    'kit-iniciacion-arduino-uno-r3-mb102-sensores',
    'Kit todo en uno compatible con Arduino UNO R3: placa controladora + cable USB, protoboard MB-102 de 830 puntos, cables Dupont, sensores (DHT11, nivel de agua, IR HW-201), display 7 segmentos, potenciómetro, buzzer, LEDs, pulsadores y resistencias.',
    'Kits Educativos',
    'Arduino Compatible',
    20.00, null, null, '/products/kit-arduino-uno-r3.jpeg', 10, 0,
    4.9, 31, true, true, false, true
  ),
  (
    'MLV-783664815',
    'Módulo BMS 3S 40A 12.6V Balanceado Protección Litio 18650 (HW-287)',
    'modulo-bms-3s-40a-12-6v-hw-287',
    'Placa de protección y balanceo BMS 3S (11.1V nominal / 12.6V máx.) modelo HW-287. Soporta descarga continua hasta 40A y carga hasta 20A con balanceo integrado por celda y protección contra sobrecarga, sobredescarga y cortocircuito.',
    'Energía y Baterías',
    'HW-287',
    4.99, null, null, '/products/bms-3s-40a-hw287.jpeg', 24, 0,
    4.8, 22, false, true, false, true
  ),
  (
    'MLV-783639197',
    'Módulo BMS 4S 40A 16.8V Balanceado Protección Litio 18650 (HW-293)',
    'modulo-bms-4s-40a-16-8v-hw-293',
    'Placa de protección y balanceo BMS 4S (14.8V nominal / 16.8V máx.) modelo HW-293 con banco de 10 MOSFETs. Soporta descarga continua de hasta 40A y carga de 20A con equilibrio individual en las 4 series.',
    'Energía y Baterías',
    'HW-293',
    4.99, null, null, '/products/bms-4s-40a-hw293.jpeg', 25, 0,
    4.8, 17, false, true, false, true
  ),
  (
    'MLV-783626503',
    'Pack x5 Módulo Cargador Batería 18650 TP4056 USB Tipo C 1A',
    'pack-x5-modulo-cargador-tp4056-usb-c',
    'Pack económico de 5 módulos cargadores TP4056 con entrada USB Tipo-C (5V / 1A) y doble chip de protección DW01A + MOSFET 8205A contra sobredescarga (2.5V), sobrecorriente (3A) y cortocircuito. Corte exacto a 4.2V.',
    'Energía y Baterías',
    'TP4056',
    4.99, null, null, '/products/tp4056-usbc-x5.jpeg', 20, 0,
    4.9, 35, false, true, false, true
  ),
  (
    'MLV-783696677',
    'Pack x3 Módulo Cargador Batería 18650 TP4056 USB Tipo C 1A',
    'pack-x3-modulo-cargador-tp4056-usb-c',
    'Pack práctico de 3 módulos cargadores TP4056 con puerto USB Tipo-C, carga de hasta 1A a 4.2V +/- 1% y protección dual integrada DW01A para celdas 18650, 21700 o LiPo.',
    'Energía y Baterías',
    'TP4056',
    2.80, null, null, '/products/tp4056-usbc-x3.jpeg', 49, 0,
    4.8, 14, false, false, true, true
  ),
  (
    'MLV-783664861',
    'Pack x3 Módulo Power Bank IP5310 5V 3.1A USB-C + USB-A',
    'pack-x3-modulo-power-bank-ip5310-usb-c',
    'Pack de 3 módulos todo-en-uno LX-LBC3.1 con chip IP5310: entrada USB-C bidireccional hasta 3A, salida USB-A estabilizada de 5V / 3.1A reales, eficiencia hasta 93%, 4 LEDs indicadores y pulsador integrado.',
    'Energía y Baterías',
    'IP5310',
    6.00, null, null, '/products/power-bank-ip5310-x3.jpeg', 5, 0,
    4.9, 16, false, false, true, true
  ),
  (
    'MLV-783626547',
    'Pack x3 Módulo Elevador DC-DC Step-Up MT3608 USB-C 2A',
    'pack-x3-modulo-elevador-mt3608-usb-c',
    'Pack de 3 convertidores Boost MT3608 con puerto USB Tipo-C y pads VIN+/VIN-. Elevan voltajes de entrada de 2V–24V hasta 28V DC regulables (2A pico) con potenciómetro multivuelta y 93% de eficiencia.',
    'Energía y Baterías',
    'MT3608',
    4.99, null, null, '/products/mt3608-usbc-x3.jpeg', 20, 0,
    4.8, 19, false, true, false, true
  ),
  (
    'MLV-783766959',
    'Batería Recargable 18650 EVE 3500mAh 3.7V Original (INR18650-35V)',
    'bateria-18650-eve-3500mah-inr18650-35v',
    'Celda cilíndrica original de Ion-Litio EVE modelo INR18650-35V con capacidad real verificable de 3500 mAh (3.5 Ah), descarga continua de hasta 10.2A, polo plano Flat-Top y peso aproximado de 48 g.',
    'Energía y Baterías',
    'EVE',
    7.50, null, null, '/products/bateria-18650-eve-3500mah.jpg', 200, 0,
    5.0, 27, true, true, false, true
  ),
  (
    'MLV-783759909',
    'Fuente de Poder DC-DC Regulable CNC SK60 60W 5A LCD Color',
    'fuente-dc-dc-regulable-sk60-60w-5a',
    'Módulo de fuente de laboratorio programable DC-DC Buck-Boost SK60 de hasta 60W y 5A con pantalla LCD a color (voltaje, corriente y potencia), ajuste digital preciso mediante perilla y botones directos, y ventilador integrado.',
    'Energía y Baterías',
    'SK60',
    28.00, null, null, '/products/fuente-sk60-60w-5a.jpeg', 10, 0,
    4.9, 15, true, false, true, true
  ),
  (
    'MLV-783696473',
    'Módulo Receptor GNSS Dual ATGM336H (GPS + BDS) + Antena IPEX',
    'modulo-receptor-gnss-atgm336h-gps-bds',
    'Receptor satelital dual GPS + BeiDou (BDS) con batería de respaldo para arranque rápido (Hot Start), protocolo NMEA 0183 UART TTL (3.3V–5V), antena cerámica externa con cable coaxial IPEX y tira de 5 pines.',
    'Sensores y Módulos',
    'ATGM336H',
    9.99, null, null, '/products/gnss-atgm336h.jpeg', 20, 0,
    4.8, 10, false, false, true, true
  ),
  (
    'MLV-783664935',
    'Módulo Sensor de Voltaje AC Monofásico ZMPT101B (Hasta 250V AC)',
    'sensor-voltaje-ac-zmpt101b-250v',
    'Sensor de tensión alterna monofásica hasta 250V AC (110V/220V) con transformador de aislamiento galvánico de alta precisión (2mA:2mA), amplificador operacional LM358, potenciómetro de ajuste y bornera de tornillo.',
    'Sensores y Módulos',
    'ZMPT101B',
    4.99, null, null, '/products/zmpt101b-sensor-ac.jpeg', 20, 0,
    4.8, 13, false, false, true, true
  ),
  (
    'MLV-783626561',
    'Placa Amplificadora de Audio Estéreo TPA3110 XH-A232 (30W + 30W)',
    'amplificador-audio-tpa3110-xh-a232-60w',
    'Amplificador digital Clase D de 2.0 canales hasta 30W + 30W (60W totales) con amplio rango de alimentación DC 8V–26V, disipador de aluminio preinstalado y etapa de filtrado con 4 capacitores de 220uF/35V e inductores.',
    'Audio y Potencia',
    'TPA3110',
    4.99, null, null, '/products/tpa3110-xh-a232.jpeg', 17, 0,
    4.9, 18, false, false, true, true
  ),
  (
    'MLV-783626587',
    'Módulo Driver Controlador Dual de Motores TB6612FNG 1.2A',
    'driver-motores-dual-tb6612fng',
    'Puente H dual MOSFET Toshiba TB6612FNG para controlar 2 motores DC o 1 motor paso a paso bipolar hasta 15V DC y 1.2A continuos por canal (3.2A pico). Reemplazo compacto y más eficiente del L298N con lógica 3.3V/5V.',
    'Robótica y Motores',
    'Toshiba',
    5.50, null, null, '/products/tb6612fng-driver.jpeg', 20, 0,
    4.8, 11, false, false, true, true
  ),
  (
    'MLV-1033926584',
    'Pantalla LCD TFT Color 1.77" 128x160 ST7735S SPI + MicroSD',
    'pantalla-lcd-tft-1-77-st7735s-128x160',
    'Pantalla gráfica TFT LCD a color de 1.77 pulgadas (128x160 px RGB) con controlador ST7735S, interfaz SPI de 4 hilos, lector MicroSD integrado en la parte trasera y pines soldados compatibles con 3.3V/5V.',
    'Pantallas',
    'ST7735S',
    8.50, null, null, '/products/pantalla-tft-177-st7735s.jpg', 6, 0,
    4.8, 14, false, false, true, true
  ),
  (
    'MLV-782817659',
    'Pantalla LCD TFT Redonda 1.53" 360x360 ST77916 QSPI IPS',
    'pantalla-lcd-tft-redonda-1-53-st77916-360x360',
    'Display circular TFT IPS de alta definición (360x360 píxeles) con controlador ST77916 e interfaz QSPI de alta velocidad para animaciones fluidas con LVGL, ESP32-S3 y STM32.',
    'Pantallas',
    'ST77916',
    12.00, null, null, '/products/pantalla-tft-redonda-153-st77916.jpg', 9, 0,
    5.0, 10, true, false, true, true
  ),
  (
    'MLV-1037370562',
    'Cable UGREEN USB-C a USB-C 100W 5A Carga Súper Rápida Trenzado',
    'cable-ugreen-usb-c-100w-5a-trenzado',
    'Cable original UGREEN USB-C a USB-C con soporte Power Delivery hasta 100W / 5A para laptops, tablets, teléfonos, Power Banks PD y cautines USB-C. Conectores de aluminio y recubrimiento de nailon trenzado reforzado.',
    'Cables y Accesorios',
    'UGREEN',
    13.50, null, null, '/products/cable-ugreen-usbc-100w.jpeg', 99, 0,
    4.9, 25, false, true, false, true
  )
on conflict (slug) do update set
  sku = excluded.sku,
  name = excluded.name,
  description = excluded.description,
  category = excluded.category,
  brand = excluded.brand,
  price = excluded.price,
  stock = excluded.stock,
  image_url = excluded.image_url,
  rating = excluded.rating,
  review_count = excluded.review_count,
  is_featured = excluded.is_featured,
  is_bestseller = excluded.is_bestseller,
  is_new = excluded.is_new,
  is_active = excluded.is_active;
