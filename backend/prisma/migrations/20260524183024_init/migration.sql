-- CreateTable
CREATE TABLE "work_types" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "default_unit" TEXT,

    CONSTRAINT "work_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "journal_entries" (
    "id" UUID NOT NULL,
    "work_date" DATE NOT NULL,
    "work_type_id" UUID NOT NULL,
    "volume" DECIMAL(12,3) NOT NULL,
    "unit" TEXT NOT NULL,
    "executor_name" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "journal_entries_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "work_types_name_key" ON "work_types"("name");

-- CreateIndex
CREATE INDEX "journal_entries_work_date_idx" ON "journal_entries"("work_date");

-- AddForeignKey
ALTER TABLE "journal_entries" ADD CONSTRAINT "journal_entries_work_type_id_fkey" FOREIGN KEY ("work_type_id") REFERENCES "work_types"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
