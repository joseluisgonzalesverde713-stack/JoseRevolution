/*
  Warnings:

  - You are about to drop the column `created_at` on the `productos` table. All the data in the column will be lost.
  - You are about to drop the column `updated_at` on the `productos` table. All the data in the column will be lost.
  - Added the required column `updatedAt` to the `productos` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "productos_categoria_idx";

-- DropIndex
DROP INDEX "productos_nombre_idx";

-- AlterTable
ALTER TABLE "productos" DROP COLUMN "created_at",
DROP COLUMN "updated_at",
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL,
ALTER COLUMN "codigo" SET DATA TYPE TEXT,
ALTER COLUMN "nombre" SET DATA TYPE TEXT,
ALTER COLUMN "categoria" SET DATA TYPE TEXT,
ALTER COLUMN "marca" SET DATA TYPE TEXT,
ALTER COLUMN "imagen" SET DATA TYPE TEXT;
