-- ------tablas de la base de datos de almara (postgres)------
-- ------se ejecuta solo cada vez que arranca la api, por eso todo usa if not exists------


-- ------usuarios del sistema (administrador y empleados)------
create table if not exists usuarios (
  id serial primary key,
  nombre varchar(80) not null,
  usuario varchar(20) not null,
  correo varchar(120) not null,
  contrasena_hash varchar(100) not null,
  rol varchar(20) not null default 'empleado' check (rol in ('administrador', 'empleado')),
  activo boolean not null default true,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create unique index if not exists usuarios_usuario_unico on usuarios (lower(usuario));
create unique index if not exists usuarios_correo_unico on usuarios (lower(correo));


-- ------productos del menu (activo = false significa eliminado logicamente)------
create table if not exists productos (
  id serial primary key,
  nombre varchar(80) not null,
  categoria varchar(20) not null,
  precio numeric(10, 2) not null check (precio > 0),
  descripcion varchar(200) not null,
  imagen_url varchar(300),
  activo boolean not null default true,
  creado_por integer references usuarios (id) on delete set null,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create index if not exists productos_activo_idx on productos (activo, categoria);


-- ------clientes de la pasteleria (tambien con eliminacion logica)------
create table if not exists clientes (
  id serial primary key,
  nombre varchar(80) not null,
  telefono varchar(20) not null,
  correo varchar(120),
  activo boolean not null default true,
  creado_por integer references usuarios (id) on delete set null,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);
create index if not exists clientes_activo_idx on clientes (activo);


-- ------sesiones abiertas (cada login crea una, el logout la cierra)------
create table if not exists sesiones (
  id uuid primary key,
  usuario_id integer not null references usuarios (id) on delete cascade,
  ip varchar(60),
  navegador varchar(120),
  creada_en timestamptz not null default now(),
  expira_en timestamptz not null,
  cerrada_en timestamptz
);
create index if not exists sesiones_usuario_idx on sesiones (usuario_id);


-- ------log de acceso: usuario, ip, evento, navegador, fecha y hora------
create table if not exists logs_acceso (
  id bigserial primary key,
  usuario_id integer references usuarios (id) on delete set null,
  usuario varchar(40) not null,
  evento varchar(30) not null,
  ip varchar(60),
  navegador varchar(120),
  agente text,
  detalle varchar(200),
  fecha_hora timestamptz not null default now()
);
create index if not exists logs_fecha_idx on logs_acceso (fecha_hora desc);
create index if not exists logs_usuario_idx on logs_acceso (lower(usuario));


-- ------intentos fallidos de login por usuario (sirve para el bloqueo)------
create table if not exists intentos_login (
  clave varchar(40) primary key,
  intentos integer not null default 0,
  bloqueado_hasta timestamptz,
  actualizado_en timestamptz not null default now()
);


-- ------tokens para recuperar la contrasena (se guarda el hash, no el token)------
create table if not exists tokens_recuperacion (
  id serial primary key,
  usuario_id integer not null references usuarios (id) on delete cascade,
  token_hash char(64) not null,
  expira_en timestamptz not null,
  usado boolean not null default false,
  creado_en timestamptz not null default now()
);
create unique index if not exists tokens_hash_unico on tokens_recuperacion (token_hash);
