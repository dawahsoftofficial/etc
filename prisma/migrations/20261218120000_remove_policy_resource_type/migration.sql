-- Policies are no longer a resource type (no rows use it; checked 18 Dec 2026).
ALTER TABLE `Resource` MODIFY `type` ENUM('SYLLABUS', 'SAMPLE_PAPER', 'GUIDE') NOT NULL;
