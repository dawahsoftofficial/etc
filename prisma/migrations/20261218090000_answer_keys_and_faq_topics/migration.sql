-- AlterTable
ALTER TABLE `Faq` MODIFY `category` ENUM('REGISTRATION', 'TEST_DAY', 'RESULTS', 'FEES', 'ACCESSIBILITY', 'INSTITUTIONS', 'TESTS', 'SUPPORT') NOT NULL;

-- CreateTable
CREATE TABLE `AnswerKey` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `slug` VARCHAR(191) NOT NULL,
    `title` VARCHAR(191) NOT NULL,
    `testId` INTEGER NULL,
    `testDate` DATE NOT NULL,
    `intro` VARCHAR(1000) NOT NULL DEFAULT '',
    `published` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `AnswerKey_slug_key`(`slug`),
    INDEX `AnswerKey_published_testDate_idx`(`published`, `testDate`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `AnswerKeyFile` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `answerKeyId` INTEGER NOT NULL,
    `mediaId` INTEGER NOT NULL,
    `paper` VARCHAR(191) NOT NULL DEFAULT '',
    `label` VARCHAR(191) NOT NULL,
    `order` INTEGER NOT NULL DEFAULT 0,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `AnswerKey` ADD CONSTRAINT `AnswerKey_testId_fkey` FOREIGN KEY (`testId`) REFERENCES `Test`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AnswerKeyFile` ADD CONSTRAINT `AnswerKeyFile_answerKeyId_fkey` FOREIGN KEY (`answerKeyId`) REFERENCES `AnswerKey`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AnswerKeyFile` ADD CONSTRAINT `AnswerKeyFile_mediaId_fkey` FOREIGN KEY (`mediaId`) REFERENCES `Media`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

