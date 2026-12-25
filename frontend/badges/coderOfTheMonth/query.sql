SELECT
    DISTINCT `cotm`.`user_id`
FROM
    `Coder_Of_The_Month` AS `cotm`
WHERE
    (
        `cotm`.`selected_by` IS NOT NULL OR
        (
            `cotm`.`ranking` = 1 AND
            NOT EXISTS (
                SELECT
                    1
                FROM
                    `Coder_Of_The_Month` AS `selected`
                WHERE
                    `selected`.`time` = `cotm`.`time` AND
                    `selected`.`category` = `cotm`.`category` AND
                    `selected`.`selected_by` IS NOT NULL
            )
        )
    ) AND
    `cotm`.`time` <= NOW();