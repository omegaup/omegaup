-- Adds the permissions that are validated in Authorization.php for the roles
-- Reviewer (3), Mentor (5), GroupIdentityCreator (7), CertificateGenerator (8)
-- and TeachingAssistant (9) (issue #10174). Each description names the
-- Authorization function that validates it and whether it depends on a group.
INSERT INTO `Permissions` (`permission_id`, `name`, `resource_type`, `description`) VALUES
-- Reviewer (3): only membership in the omegaup:quality-reviewer group.
(52, 'quality_nomination.review', 'capability', 'Enviar y ver nominaciones de calidad. isQualityReviewer: solo grupo.'),
(53, 'problem.change_restricted_visibility', 'capability', 'Cambiar visibilidad de problemas con advertencia o prohibidos. isQualityReviewer: solo grupo.'),
(54, 'problem.view_quality_review', 'capability', 'Ver el panel de revisión de calidad de un problema. isQualityReviewer: solo grupo.'),
-- Mentor (5): only membership in the omegaup:mentor group, plus a date rule.
(55, 'coder_of_the_month.view_email', 'capability', 'Ver el correo del coder del mes. canViewEmail: solo grupo (isMentor).'),
(56, 'coder_of_the_month.select', 'capability', 'Elegir coder o escuela del mes. isMentor: solo grupo; canChooseCoderOrSchool: solo fecha.'),
-- GroupIdentityCreator (7): group membership or the role in the group ACL.
(57, 'identity.manage_group_identities', 'capability', 'Crear y editar identidades de grupos. isGroupIdentityCreator: grupo o rol en el ACL del grupo.'),
(58, 'group.view_organizer_options', 'capability', 'Ver las opciones de organizador en un grupo. canCreateGroupIdentities: grupo o rol en el ACL.'),
-- CertificateGenerator (8): group membership or the role in the group ACL.
(59, 'certificate.generate_contest', 'capability', 'Generar certificados de un concurso. isCertificateGenerator: grupo o rol; y admin del concurso.'),
(60, 'course.set_certificate_progress', 'capability', 'Definir el progreso mínimo para certificado de un curso. isCertificateGenerator: grupo o rol.'),
-- TeachingAssistant (9): role in the ACL of each course.
(61, 'submission.set_feedback', 'capability', 'Dar retroalimentación a envíos de un curso. isTeachingAssistant: rol en el ACL del curso.'),
(62, 'course.manage_as_assistant', 'capability', 'Gestionar solicitudes, alumnos y envíos de un curso. isAdminOrTeachingAssistant: rol en el curso.');

INSERT INTO `Roles_Permissions` (`role_id`, `permission_id`) VALUES
(3, 52), (3, 53), (3, 54),
(5, 55), (5, 56),
(7, 57), (7, 58),
(8, 59), (8, 60),
(9, 61), (9, 62);
