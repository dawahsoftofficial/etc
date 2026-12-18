-- "Upcoming" status for admission and recruitment notices (and schedule rows) announced before they open.
ALTER TABLE `Notice` MODIFY `status` ENUM('UPCOMING', 'OPEN', 'CLOSING', 'RESULT', 'CLOSED') NOT NULL DEFAULT 'OPEN';
ALTER TABLE `ScheduleEntry` MODIFY `status` ENUM('UPCOMING', 'OPEN', 'CLOSING', 'RESULT', 'CLOSED') NOT NULL DEFAULT 'OPEN';
