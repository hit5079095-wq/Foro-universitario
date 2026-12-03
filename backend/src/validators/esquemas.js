import { z } from 'zod';

const nombre = z.string({ error: 'El nombre es obligatorio' })
    .trim().min(1, 'El nombre es obligatorio').max(100, 'El nombre no puede superar 100 caracteres');
const correo = z.string({ error: 'El correo es obligatorio' })
    .trim().toLowerCase().email('Debe ser un correo válido');
const password = z.string({ error: 'La contraseña es obligatoria' })
    .min(8, 'La contraseña debe tener al menos 8 caracteres')
    .max(72, 'La contraseña no puede superar 72 caracteres');
const ubicacion = z.preprocess(
    (valor) => typeof valor === 'string' && !valor.trim() ? null : valor,
    z.string().trim().max(100, 'La ubicación no puede superar 100 caracteres').nullable().optional()
);
const imagenUrl = z.preprocess(
    (valor) => typeof valor === 'string' && !valor.trim() ? null : valor,
    z.string().trim().url('La imagen debe ser una URL válida')
        .refine((valor) => /^https?:\/\//i.test(valor), 'La imagen debe usar HTTP o HTTPS')
        .nullable().optional()
);

export default {
    registro: z.object({ nombre, correo, password }),
    login: z.object({
        correo,
        password: z.string({ error: 'La contraseña es obligatoria' })
            .min(1, 'La contraseña es obligatoria')
    }),
    editarPerfil: z.object({ nombre }),
    cambiarPassword: z.object({
        passwordActual: z.string({ error: 'La contraseña actual es obligatoria' }).min(1, 'La contraseña actual es obligatoria'),
        passwordNueva: password
    }),
    categoria: z.object({ nombre }),
    rol: z.object({
        rol: z.enum(['estudiante', 'admin'], { error: 'El rol debe ser estudiante o admin' })
    }),
    reporte: z.object({
        titulo: z.string({ error: 'El título es obligatorio' }).trim()
            .min(5, 'El título debe tener entre 5 y 120 caracteres')
            .max(120, 'El título debe tener entre 5 y 120 caracteres'),
        descripcion: z.string({ error: 'La descripción es obligatoria' }).trim()
            .min(10, 'La descripción debe tener entre 10 y 1000 caracteres')
            .max(1000, 'La descripción debe tener entre 10 y 1000 caracteres'),
        categoriaId: z.coerce.number({ error: 'La categoría debe ser un número entero positivo' })
            .int('La categoría debe ser un número entero positivo')
            .positive('La categoría debe ser un número entero positivo'),
        ubicacion,
        imagenUrl
    }),
    editarReporte: z.object({
        titulo: z.string({ error: 'El título es obligatorio' }).trim()
            .min(5, 'El título debe tener entre 5 y 120 caracteres')
            .max(120, 'El título debe tener entre 5 y 120 caracteres'),
        descripcion: z.string({ error: 'La descripción es obligatoria' }).trim()
            .min(10, 'La descripción debe tener entre 10 y 1000 caracteres')
            .max(1000, 'La descripción debe tener entre 10 y 1000 caracteres'),
        ubicacion,
        imagenUrl
    }),
    comentario: z.object({
        contenido: z.string({ error: 'El contenido es obligatorio' }).trim()
            .min(1, 'El comentario debe tener entre 1 y 500 caracteres')
            .max(500, 'El comentario debe tener entre 1 y 500 caracteres')
    }),
    activo: z.object({
        activo: z.boolean({ error: 'El campo activo debe ser verdadero o falso' })
    }),
    anuncio: z.object({
        titulo: z.string({ error: 'El título es obligatorio' }).trim()
            .min(3, 'El título debe tener entre 3 y 120 caracteres')
            .max(120, 'El título debe tener entre 3 y 120 caracteres'),
        contenido: z.string({ error: 'El contenido es obligatorio' }).trim()
            .min(5, 'El contenido debe tener entre 5 y 1000 caracteres')
            .max(1000, 'El contenido debe tener entre 5 y 1000 caracteres'),
        tipo: z.enum(['info', 'aviso', 'urgente'], { error: 'El tipo debe ser info, aviso o urgente' }).default('info'),
        // Vacío o ausente = anuncio global.
        categoriaId: z.preprocess(
            (valor) => valor === '' || valor === undefined ? null : valor,
            z.coerce.number({ error: 'El sector debe ser un número entero positivo' })
                .int('El sector debe ser un número entero positivo')
                .positive('El sector debe ser un número entero positivo')
                .nullable()
        ),
        expiraEn: z.preprocess(
            (valor) => valor === '' || valor === undefined ? null : valor,
            z.coerce.date({ error: 'La fecha de expiración no es válida' }).nullable()
        )
    }),
    estado: z.object({
        estado: z.enum(['pendiente', 'en_proceso', 'resuelto'], {
            error: 'El estado debe ser pendiente, en_proceso o resuelto'
        })
    })
};
