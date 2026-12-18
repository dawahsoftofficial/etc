-- "Mark as new": a flashing NEW badge shown in front of the item on the site.
ALTER TABLE `Notice` ADD COLUMN `isNew` BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE `Advertisement` ADD COLUMN `isNew` BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE `RollNoSlip` ADD COLUMN `isNew` BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE `AnswerKey` ADD COLUMN `isNew` BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE `Resource` ADD COLUMN `isNew` BOOLEAN NOT NULL DEFAULT false;
