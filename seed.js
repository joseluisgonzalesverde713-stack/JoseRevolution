equire("dotenv/config");
const prisma = require("/src/lib/prisma");

async function main() {
    await prisma.habitacion.createMany({
        data: [
            { nombre: "habitacion 101", fecha: new Date("2026-11-01T09:00:00") },
            { nombre: "habitacion 102", fecha: new Date("2026-11-03T10:00:00") },
            { nombre: "habitacion 103", fecha: new Date("2026-11-03T09:00:00") },
            { nombre: "habitacion 104", fecha: new Date("2026-11-04T09:00:00") },
            { nombre: "habitacion 105", fecha: new Date("2026-11-05T09:00:00") },
        ]
    });
    console.log("Habitaciones insertadas correctamente");
}

main()
.catch((e) => {console.error(e); process.exit(1);})
.finally(async () => {await prisma.$disconnect();});