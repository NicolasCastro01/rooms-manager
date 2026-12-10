-- CheckConstraint: capacidade da sala deve ser positiva
ALTER TABLE "rooms"
  ADD CONSTRAINT "rooms_capacity_positive"
  CHECK ("capacity" > 0);
