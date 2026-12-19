-- Indexes for /rank/ filtered listing and /problem/collection/ public listing.
-- ranking alone already has KEY `rank` (`ranking`); these composites cover
-- country/school filters and the quality-seal collection scan path.

ALTER TABLE `User_Rank`
    ADD INDEX `idx_user_rank_country_ranking` (`country_id`, `ranking`),
    ADD INDEX `idx_user_rank_school_ranking` (`school_id`, `ranking`);

ALTER TABLE `Problems`
    ADD INDEX `idx_problems_quality_visibility_id` (`quality_seal`, `visibility`, `problem_id`);
