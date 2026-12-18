-- Official ETC notifications (BoG decisions, rule changes, postponements) as a resource type.
ALTER TABLE `Resource` MODIFY `type` ENUM('SYLLABUS', 'SAMPLE_PAPER', 'GUIDE', 'NOTIFICATION') NOT NULL;
