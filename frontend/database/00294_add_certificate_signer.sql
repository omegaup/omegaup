ALTER TABLE `Certificates`
  ADD COLUMN `signer` varchar(255) DEFAULT NULL
    COMMENT 'Nombre del firmante con el que se emitió el diploma';

INSERT INTO `System_Settings` (
  `setting_key`,
  `setting_value`,
  `setting_description`
) VALUES (
  'certificate_signer',
  'Sergio Márquez',
  'Nombre del firmante vigente para diplomas'
);
