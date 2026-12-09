---
# BORRADOR: la fecha de inicio del trabajo en Excel no figura en el CV ni en un historial
# de git (2026-08 sale de los metadatos de los archivos), y no está confirmado si la
# aplicación web también fue parte del encargo. Ver el informe de la Task 9.
titulo:
  es: 'Bitácoras de viaje y liquidación'
  en: 'Trip logs and driver settlement'
resumen:
  es: 'Automatización a pedido de las bitácoras de transporte de carga de una empresa en México: combustible, kilometraje, viáticos, comisiones y boletas en PDF.'
  en: 'Commissioned automation of the freight trip logs of a company in Mexico: fuel, mileage, per diems, commissions and PDF receipts.'
proposito:
  es: 'Un trabajador de una empresa en México me lo encargó para controlar los viajes y el inventario de la empresa, y reducir los tiempos y los errores de captura.'
  en: 'A worker at a company in Mexico commissioned it to keep track of the company''s trips and inventory, and to cut down on data-entry time and errors.'
rol:
  es: 'Diseño y desarrollo, a pedido del cliente.'
  en: 'Design and development, commissioned by the client.'
descripcion:
  es: |
    En Excel, cada viaje se captura en una hoja: kilómetros de salida y llegada, recargas de combustible, casetas, gastos extra y fletes. Con eso la planilla calcula los kilómetros recorridos, los litros que debió gastar según el peso de la carga y el tipo de viaje, el rendimiento real del combustible, la comisión del operador, el efectivo que sobró y el sueldo final, con un bono si ahorró combustible y un descuento si gastó de más. Cada viaje genera su boleta en PDF.

    Un segundo libro lleva el inventario de productos y refacciones: se registran entradas y salidas, y el stock actual y su estado (normal, bajo o agotado) se calculan solos.

    Después llevé esos mismos procesos a una aplicación web con React, TypeScript y Supabase, con usuarios y roles (operador, gerencia y administrador). Las fórmulas, transcritas de las hojas originales, se calculan en la base de datos, para que la pantalla nunca muestre un número distinto al guardado.
  en: |
    In Excel, each trip is entered on one sheet: departure and arrival mileage, fuel stops, tolls, extra expenses and freight charges. From that, the workbook works out the distance driven, the fuel the trip should have used given the load weight and trip type, the actual fuel economy, the driver's commission, the leftover cash and the final pay, with a bonus for saving fuel and a deduction for using too much. Each trip produces its receipt as a PDF.

    A second workbook tracks the inventory of products and spare parts: stock movements in and out are recorded, and the current stock and its status (normal, low or out of stock) are calculated automatically.

    I later moved those same processes into a web application built with React, TypeScript and Supabase, with users and roles (driver, management and admin). The formulas, transcribed from the original sheets, are computed in the database, so the screen can never show a number different from the stored one.
categoria: pedido
fechaInicio: '2026-08'
fechaFin: '2026-09'
estado: completo
stack: ['Excel', 'React', 'TypeScript', 'Vite', 'Supabase', 'PostgreSQL']
privado: true
imagenes: []
borrador: true
---
