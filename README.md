# Sendingia - Plataforma de Email Marketing

Una aplicación moderna de email marketing construida con Next.js, Prisma y PostgreSQL, inspirada en Mailchimp.

## 🚀 Características

- ✅ Autenticación completa (registro/login)
- ✅ Dashboard con menú lateral responsive
- ✅ Gestión de campañas de email
- ✅ Gestión de contactos/suscriptores
- ✅ Analíticas básicas
- ✅ Diseño moderno con Tailwind CSS
- ✅ Base de datos PostgreSQL con Prisma ORM

## 🛠️ Tecnologías

- **Framework:** Next.js 14 (App Router)
- **Lenguaje:** TypeScript
- **Base de datos:** PostgreSQL
- **ORM:** Prisma
- **Autenticación:** NextAuth.js
- **Estilos:** Tailwind CSS
- **Componentes UI:** Radix UI
- **Iconos:** Lucide React

## 📦 Instalación

1. **Instalar dependencias:**
```bash
npm install
```

2. **Configurar variables de entorno:**

Copia el archivo `.env.example` a `.env`:
```bash
cp .env.example .env
```

Edita `.env` con tus credenciales:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/sendingia?schema=public"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="tu-secreto-aqui"
```

Para generar `NEXTAUTH_SECRET`:
```bash
openssl rand -base64 32
```

3. **Configurar la base de datos:**

Asegúrate de tener PostgreSQL instalado y ejecutándose, luego:

```bash
# Crear las migraciones
npx prisma migrate dev --name init

# Generar el cliente de Prisma
npx prisma generate
```

4. **Ejecutar en modo desarrollo:**
```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:3000`

## 📚 Estructura del Proyecto

```
sendingia/
├── app/
│   ├── api/              # API Routes
│   │   ├── auth/         # Autenticación
│   │   ├── campaigns/    # CRUD de campañas
│   │   └── contacts/     # CRUD de contactos
│   ├── dashboard/        # Páginas del dashboard
│   ├── login/            # Página de login
│   ├── register/         # Página de registro
│   └── page.tsx          # Landing page
├── components/
│   ├── ui/               # Componentes UI reutilizables
│   ├── sidebar.tsx       # Menú lateral
│   └── providers.tsx     # Providers (SessionProvider)
├── lib/
│   ├── prisma.ts         # Cliente de Prisma
│   └── utils.ts          # Utilidades
├── prisma/
│   └── schema.prisma     # Esquema de base de datos
└── types/
    └── next-auth.d.ts    # Tipos de NextAuth
```

## 🗄️ Modelo de Base de Datos

- **User:** Usuarios de la aplicación
- **Contact:** Contactos/suscriptores
- **Campaign:** Campañas de email
- **Email:** Registros de emails enviados con métricas

## 🎨 Funcionalidades

### Landing Page
- Hero section con call-to-action
- Sección de características
- Beneficios del producto
- Footer completo

### Autenticación
- Registro de usuarios con validación
- Login con credenciales
- Sesiones seguras con NextAuth
- Protección de rutas del dashboard

### Dashboard
- Vista general con métricas
- Gestión de campañas
- Gestión de contactos
- Analíticas (próximamente)
- Plantillas (próximamente)
- Configuración (próximamente)

## 🔒 Seguridad

- Contraseñas hasheadas con bcrypt
- Sesiones JWT con NextAuth
- Rutas API protegidas
- Validación de datos en servidor

## 📱 Responsive

La aplicación es completamente responsive y funciona en:
- 📱 Móviles
- 📱 Tablets
- 💻 Desktop

## 🚀 Producción

Para construir la aplicación para producción:

```bash
npm run build
npm start
```

## 📝 Scripts Disponibles

- `npm run dev` - Modo desarrollo
- `npm run build` - Construir para producción
- `npm start` - Iniciar en producción
- `npm run lint` - Linter ESLint
- `npx prisma studio` - Interfaz visual de la BD

## 🔮 Próximas Características

- [ ] Editor de plantillas de email
- [ ] Envío masivo de emails con SMTP
- [ ] Programación de campañas
- [ ] Analíticas avanzadas (tasas de apertura, clics)
- [ ] Segmentación de contactos
- [ ] Importación masiva de contactos (CSV)
- [ ] Testing A/B
- [ ] Automatizaciones

## 🤝 Contribuir

Las contribuciones son bienvenidas. Por favor, abre un issue o pull request.

## 📄 Licencia

MIT

---

Desarrollado con ❤️ usando Next.js y TypeScript
