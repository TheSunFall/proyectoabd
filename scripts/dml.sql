-- INSERTAR ROLES

INSERT INTO role (id_role, name_role, role_description) VALUES ('A', 'Administrador', 'Acceso completo al sistema');
INSERT INTO role (id_role, name_role, role_description) VALUES ('G', 'Guardabosque', 'Puede registrar avistamientos y reportar amenazas');

-- INSERTAR HÁBITATS

INSERT INTO habitat (id_habitat, description_habit, name_habit, type_habit)
VALUES ('HAB0001', 'Selva tropical húmeda con alta biodiversidad', 'Bosque Amazónico', 'Terrestre');
INSERT INTO habitat (id_habitat, description_habit, name_habit, type_habit)
VALUES ('HAB0002', 'Ecosistema de alta montaña con vegetación única', 'Páramo Andino', 'Terrestre');
INSERT INTO habitat (id_habitat, description_habit, name_habit, type_habit)
VALUES ('HAB0003', 'Humedal tropical más grande del mundo', 'Pantanal', 'Acuático-Terrestre');
INSERT INTO habitat (id_habitat, description_habit, name_habit, type_habit)
VALUES ('HAB0004', 'Praderas tropicales con fauna diversa', 'Sabana Africana', 'Terrestre');
INSERT INTO habitat (id_habitat, description_habit, name_habit, type_habit)
VALUES ('HAB0005', 'Ecosistema marino costero rico en nutrientes', 'Manglar Costero', 'Acuático');
INSERT INTO habitat (id_habitat, description_habit, name_habit, type_habit)
VALUES ('HAB0006', 'Bosque nublado de alta biodiversidad', 'Bosque Nuboso', 'Terrestre');

-- INSERTAR ESPECIES

INSERT INTO specie (id_specie, scientific_name, common_name, risk_category, estimated_population, description_esp)
VALUES ('ESP0001', 'Panthera onca', 'Jaguar', 'En Peligro', 15000, 'Gran felino americano en peligro de extinción');
INSERT INTO specie (id_specie, scientific_name, common_name, risk_category, estimated_population, description_esp)
VALUES ('ESP0002', 'Vicugna vicugna', 'Vicuña', 'Preocupación menor', 350000, 'Camélido sudamericano valorado por su lana');
INSERT INTO specie (id_specie, scientific_name, common_name, risk_category, estimated_population, description_esp)
VALUES ('ESP0003', 'Brachyteles arachnoides', 'Mono araña', 'En Peligro Crítico', 1200, 'Primate endémico de Brasil en peligro crítico');
INSERT INTO specie (id_specie, scientific_name, common_name, risk_category, estimated_population, description_esp)
VALUES ('ESP0004', 'Chelonoidis nigra', 'Tortuga gigante de Galápagos', 'Vulnerable', 20000, 'Tortuga terrestre emblemática de Galápagos');
INSERT INTO specie (id_specie, scientific_name, common_name, risk_category, estimated_population, description_esp)
VALUES ('ESP0005', 'Spheniscus humboldti', 'Pingüino de Humboldt', 'Vulnerable', 50000, 'Pingüino que habita las costas de Perú y Chile');
INSERT INTO specie (id_specie, scientific_name, common_name, risk_category, estimated_population, description_esp)
VALUES ('ESP0006', 'Inia geoffrensis', 'Delfín rosado', 'En Peligro', 30000, 'Delfín de agua dulce del Amazonas');
INSERT INTO specie (id_specie, scientific_name, common_name, risk_category, estimated_population, description_esp)
VALUES ('ESP0007', 'Puma concolor', 'Puma', 'Preocupación menor', 50000, 'Gran felino americano de amplia distribución');
INSERT INTO specie (id_specie, scientific_name, common_name, risk_category, estimated_population, description_esp)
VALUES ('ESP0008', 'Tapirus terrestris', 'Tapir brasileño', 'Vulnerable', 15000, 'Mamífero herbívoro de la selva amazónica');

-- INSERTAR USUARIOS

INSERT INTO usr (id_user,id_role, name_user, email, names, lastnames, passwd)
VALUES ('USR0001','A', 'Adriano Medrano', 'adriano.medrano@ecowild.org', 'Adriano', 'Medrano', 'admin');
INSERT INTO usr (id_user,id_role, name_user, email, names, lastnames, passwd)
VALUES ('USR0002','G', 'Carlos Guardia', 'carlos.guardia@ecowild.org', 'Carlos', 'Guardia', 'abc');
INSERT INTO usr (id_user,id_role, name_user, email, names, lastnames, passwd)
VALUES ('USR0003','G', 'María Silva', 'maria.silva@ecowild.org', 'María', 'Silva', '12345');
INSERT INTO usr (id_user,id_role, name_user, email, names, lastnames, passwd)
VALUES ('USR0004','G', 'Luis Fernández', 'luis.fernandez@ecowild.org', 'Luis', 'Fernández', '1972');
INSERT INTO usr (id_user,id_role, name_user, email, names, lastnames, passwd)
VALUES ('USR0005','G', 'Ana Rodríguez', 'ana.rodriguez@ecowild.org', 'Ana', 'Rodríguez', 'password');
INSERT INTO usr (id_user,id_role, name_user, email, names, lastnames, passwd)
VALUES ('USR0006','A', 'Pedro Gómez', 'pedro.gomez@ecowild.org', 'Pedro', 'Gómez', '123');
INSERT INTO usr (id_user,id_role, name_user, email, names, lastnames, passwd)
VALUES ('USR0007','G', 'Sofía Castro', 'sofia.castro@ecowild.org', 'Sofía', 'Castro', 'pass');
INSERT INTO usr (id_user,id_role, name_user, email, names, lastnames, passwd)
VALUES ('USR0008','G', 'Roberto Vargas', 'roberto.vargas@ecowild.org', 'Roberto', 'Vargas', '1111');

-- INSERTAR RELACIONES ESPECIE-HÁBITAT

INSERT INTO specie_habitat (id_ind_habit, id_habitat, id_specie, start_date_ind, end_date_ind)
VALUES ('SH000000000001', 'HAB0001', 'ESP0001', SYSDATE - 365, ADD_MONTHS(SYSDATE, 12));
INSERT INTO specie_habitat (id_ind_habit, id_habitat, id_specie, start_date_ind, end_date_ind)
VALUES ('SH000000000002', 'HAB0002', 'ESP0002', SYSDATE - 365, ADD_MONTHS(SYSDATE, 12));
INSERT INTO specie_habitat (id_ind_habit, id_habitat, id_specie, start_date_ind, end_date_ind)
VALUES ('SH000000000003', 'HAB0001', 'ESP0003', SYSDATE - 365, ADD_MONTHS(SYSDATE, 12));
INSERT INTO specie_habitat (id_ind_habit, id_habitat, id_specie, start_date_ind, end_date_ind)
VALUES ('SH000000000004', 'HAB0003', 'ESP0004', SYSDATE - 365, ADD_MONTHS(SYSDATE, 12));
INSERT INTO specie_habitat (id_ind_habit, id_habitat, id_specie, start_date_ind, end_date_ind)
VALUES ('SH000000000005', 'HAB0005', 'ESP0005', SYSDATE - 365, ADD_MONTHS(SYSDATE, 12));
INSERT INTO specie_habitat (id_ind_habit, id_habitat, id_specie, start_date_ind, end_date_ind)
VALUES ('SH000000000006', 'HAB0001', 'ESP0006', SYSDATE - 365, ADD_MONTHS(SYSDATE, 12));
INSERT INTO specie_habitat (id_ind_habit, id_habitat, id_specie, start_date_ind, end_date_ind)
VALUES ('SH000000000007', 'HAB0006', 'ESP0007', SYSDATE - 365, ADD_MONTHS(SYSDATE, 12));
INSERT INTO specie_habitat (id_ind_habit, id_habitat, id_specie, start_date_ind, end_date_ind)
VALUES ('SH000000000008', 'HAB0001', 'ESP0008', SYSDATE - 365, ADD_MONTHS(SYSDATE, 12));
INSERT INTO specie_habitat (id_ind_habit, id_habitat, id_specie, start_date_ind, end_date_ind)
VALUES ('SH000000000009', 'HAB0004', 'ESP0001', SYSDATE - 180, ADD_MONTHS(SYSDATE, 12));
INSERT INTO specie_habitat (id_ind_habit, id_habitat, id_specie, start_date_ind, end_date_ind)
VALUES ('SH000000000010', 'HAB0006', 'ESP0002', SYSDATE - 180, ADD_MONTHS(SYSDATE, 12));

-- INSERTAR INDIVIDUOS


--  Jaguares (ESP0001 → HAB0001 → SH000000000001)
INSERT INTO individual (id_individual, id_ind_habit, gender, approx_age, health_status, register_date)
VALUES ('IND0001', 'SH000000000001', 'M', 5, 'Saludable', SYSDATE - 365);
INSERT INTO individual (id_individual, id_ind_habit, gender, approx_age, health_status, register_date)
VALUES ('IND0002', 'SH000000000001', 'F', 4, 'Saludable', SYSDATE - 300);
INSERT INTO individual (id_individual, id_ind_habit, gender, approx_age, health_status, register_date)
VALUES ('IND0003', 'SH000000000001', 'M', 3, 'Herido leve', SYSDATE - 200);
INSERT INTO individual (id_individual, id_ind_habit, gender, approx_age, health_status, register_date)
VALUES ('IND0004', 'SH000000000009', 'F', 6, 'Saludable', SYSDATE - 400); -- Jaguar también puede estar en HAB0004
--  Vicuñas (ESP0002 → HAB0002 → SH000000000002)
INSERT INTO individual (id_individual, id_ind_habit, gender, approx_age, health_status, register_date)
VALUES ('IND0005', 'SH000000000002', 'F', 3, 'Saludable', SYSDATE - 150);
INSERT INTO individual (id_individual, id_ind_habit, gender, approx_age, health_status, register_date)
VALUES ('IND0006', 'SH000000000002', 'M', 4, 'Saludable', SYSDATE - 180);
INSERT INTO individual (id_individual, id_ind_habit, gender, approx_age, health_status, register_date)
VALUES ('IND0007', 'SH000000000010', 'F', 2, 'Saludable', SYSDATE - 100); -- También hay Vicuñas en HAB0006
--  Monos araña (ESP0003 → HAB0001 → SH000000000003)
INSERT INTO individual (id_individual, id_ind_habit, gender, approx_age, health_status, register_date)
VALUES ('IND0008', 'SH000000000003', 'M', 8, 'En tratamiento', SYSDATE - 250);
INSERT INTO individual (id_individual, id_ind_habit, gender, approx_age, health_status, register_date)
VALUES ('IND0009', 'SH000000000003', 'F', 7, 'Saludable', SYSDATE - 220);
INSERT INTO individual (id_individual, id_ind_habit, gender, approx_age, health_status, register_date)
VALUES ('IND0010', 'SH000000000003', 'M', 5, 'Saludable', SYSDATE - 190);
--  Tortugas gigantes (ESP0004 → HAB0003 → SH000000000004)
INSERT INTO individual (id_individual, id_ind_habit, gender, approx_age, health_status, register_date)
VALUES ('IND0011', 'SH000000000004', 'M', 50, 'Saludable', SYSDATE - 500);
INSERT INTO individual (id_individual, id_ind_habit, gender, approx_age, health_status, register_date)
VALUES ('IND0012', 'SH000000000004', 'F', 45, 'Saludable', SYSDATE - 480);
--  Pingüinos (ESP0005 → HAB0005 → SH000000000005)
INSERT INTO individual (id_individual, id_ind_habit, gender, approx_age, health_status, register_date)
VALUES ('IND0013', 'SH000000000005', 'M', 3, 'Saludable', SYSDATE - 120);
INSERT INTO individual (id_individual, id_ind_habit, gender, approx_age, health_status, register_date)
VALUES ('IND0014', 'SH000000000005', 'F', 4, 'Saludable', SYSDATE - 140);
--  Delfines rosados (ESP0006 → HAB0001 → SH000000000006)
INSERT INTO individual (id_individual, id_ind_habit, gender, approx_age, health_status, register_date)
VALUES ('IND0015', 'SH000000000006', 'F', 8, 'Saludable', SYSDATE - 280);
INSERT INTO individual (id_individual, id_ind_habit, gender, approx_age, health_status, register_date)
VALUES ('IND0016', 'SH000000000006', 'M', 7, 'Saludable', SYSDATE - 260);
--  Pumas (ESP0007 → HAB0006 → SH000000000007)
INSERT INTO individual (id_individual, id_ind_habit, gender, approx_age, health_status, register_date)
VALUES ('IND0017', 'SH000000000007', 'M', 4, 'Saludable', SYSDATE - 160);
INSERT INTO individual (id_individual, id_ind_habit, gender, approx_age, health_status, register_date)
VALUES ('IND0018', 'SH000000000007', 'F', 3, 'Saludable', SYSDATE - 130);
--  Tapires (ESP0008 → HAB0001 → SH000000000008)
INSERT INTO individual (id_individual, id_ind_habit, gender, approx_age, health_status, register_date)
VALUES ('IND0019', 'SH000000000008', 'M', 6, 'Saludable', SYSDATE - 210);
INSERT INTO individual (id_individual, id_ind_habit, gender, approx_age, health_status, register_date)
VALUES ('IND0020', 'SH000000000008', 'F', 5, 'Saludable', SYSDATE - 190);

-- INSERTAR AMENAZAS

INSERT INTO threat (id_threat, id_specie, type, description_thr, solved)
VALUES ('THR000001', 'ESP0001', 'Caza furtiva', 'Caza ilegal de jaguares para comercio de pieles', 0);
INSERT INTO threat (id_threat, id_specie, type, description_thr, solved)
VALUES ('THR000002', 'ESP0003', 'Deforestación', 'Pérdida de hábitat por tala indiscriminada', 0);
INSERT INTO threat (id_threat, id_specie, type, description_thr, solved)
VALUES ('THR000003', 'ESP0006', 'Contaminación', 'Contaminación de ríos por mercurio de minería ilegal', 0);
INSERT INTO threat (id_threat, id_specie, type, description_thr, solved)
VALUES ('THR000004', 'ESP0005', 'Cambio climático', 'Aumento de temperatura afecta fuentes de alimento', 1);
INSERT INTO threat (id_threat, id_specie, type, description_thr, solved)
VALUES ('THR000005', 'ESP0002', 'Caza furtiva', 'Caza ilegal para obtención de lana', 0);
INSERT INTO threat (id_threat, id_specie, type, description_thr, solved)
VALUES ('THR000006', 'ESP0008', 'Pérdida de hábitat', 'Fragmentación del bosque por expansión agrícola', 0);
INSERT INTO threat (id_threat, id_specie, type, description_thr, solved)
VALUES ('THR000007', 'ESP0004', 'Especies invasoras', 'Introducción de especies que compiten por recursos', 1);
INSERT INTO threat (id_threat, id_specie, type, description_thr, solved)
VALUES ('THR000008', 'ESP0007', 'Conflicto humano-fauna', 'Caza por depredación de ganado', 0);

-- INSERTAR AVISTAMIENTOS

-- Avistamientos de jaguares
INSERT INTO sighting (id_sighting, id_individual, id_user, datetime, coordinates, notes)
VALUES ('SIG0000001', 'IND0001', 'USR0002', SYSDATE - 30, '-12.123456, -77.123456', 'Jaguar macho adulto en buen estado de salud, cazando');
INSERT INTO sighting (id_sighting, id_individual, id_user, datetime, coordinates, notes)
VALUES ('SIG0000002', 'IND0002', 'USR0003', SYSDATE - 25, '-12.234567, -77.234567', 'Hembra con dos crías, aparentemente saludable');
INSERT INTO sighting (id_sighting, id_individual, id_user, datetime, coordinates, notes)
VALUES ('SIG0000003', 'IND0003', 'USR0004', SYSDATE - 20, '-12.345678, -77.345678', 'Individuo joven con herida leve en pata trasera');
INSERT INTO sighting (id_sighting, id_individual, id_user, datetime, coordinates, notes)
VALUES ('SIG0000004', 'IND0001', 'USR0002', SYSDATE - 15, '-12.456789, -77.456789', 'Mismo jaguar macho, herida cicatrizando bien');
-- Avistamientos de vicuñas
INSERT INTO sighting (id_sighting, id_individual, id_user, datetime, coordinates, notes)
VALUES ('SIG0000005', 'IND0005', 'USR0003', SYSDATE - 10, '-11.987654, -76.987654', 'Grupo de 15 vicuñas pastando en zona protegida');
INSERT INTO sighting (id_sighting, id_individual, id_user, datetime, coordinates, notes)
VALUES ('SIG0000006', 'IND0006', 'USR0004', SYSDATE - 8, '-11.876543, -76.876543', 'Macho adulto vigilando el grupo');
INSERT INTO sighting (id_sighting, id_individual, id_user, datetime, coordinates, notes)
VALUES ('SIG0000007', 'IND0007', 'USR0005', SYSDATE - 5, '-11.765432, -76.765432', 'Cría de vicuña jugando con el grupo');
-- Avistamientos de monos araña
INSERT INTO sighting (id_sighting, id_individual, id_user, datetime, coordinates, notes)
VALUES ('SIG0000008', 'IND0008', 'USR0006', SYSDATE - 12, '-13.111111, -78.111111', 'Mono araña observado en copa de árbol, en tratamiento');
INSERT INTO sighting (id_sighting, id_individual, id_user, datetime, coordinates, notes)
VALUES ('SIG0000009', 'IND0009', 'USR0007', SYSDATE - 9, '-13.222222, -78.222222', 'Grupo familiar de 8 individuos moviéndose entre árboles');
INSERT INTO sighting (id_sighting, id_individual, id_user, datetime, coordinates, notes)
VALUES ('SIG0000010', 'IND0010', 'USR0008', SYSDATE - 6, '-13.333333, -78.333333', 'Individuo joven buscando alimento');
-- Avistamientos de otras especies
INSERT INTO sighting (id_sighting, id_individual, id_user, datetime, coordinates, notes)
VALUES ('SIG0000011', 'IND0011', 'USR0002', SYSDATE - 18, '-0.953729, -91.445572', 'Tortuga gigante alimentándose de vegetación');
INSERT INTO sighting (id_sighting, id_individual, id_user, datetime, coordinates, notes)
VALUES ('SIG0000012', 'IND0013', 'USR0005', SYSDATE - 14, '-12.056121, -77.157375', 'Pingüino nadando cerca de la costa');
INSERT INTO sighting (id_sighting, id_individual, id_user, datetime, coordinates, notes)
VALUES ('SIG0000013', 'IND0015', 'USR0003', SYSDATE - 11, '-3.465305, -64.708397', 'Delfín rosado saltando en el río Amazonas');
INSERT INTO sighting (id_sighting, id_individual, id_user, datetime, coordinates, notes)
VALUES ('SIG0000014', 'IND0017', 'USR0004', SYSDATE - 7, '-12.789012, -77.789012', 'Puma descansando en zona rocosa');
INSERT INTO sighting (id_sighting, id_individual, id_user, datetime, coordinates, notes)
VALUES ('SIG0000015', 'IND0019', 'USR0002', SYSDATE - 4, '-3.456789, -64.567890', 'Tapir cruzando el río al atardecer');

-- INSERTAR REPORTES DE AMENAZAS (CORREGIDOS)

INSERT INTO threat_report (id_report, id_user, id_threat, location, description_thr_rep, datetime_thr)
VALUES ('TRP0000001', 'USR0002', 'THR000001', 'Zona Norte de la Reserva Amazónica', 'Evidencia de cazadores furtivos en zona norte, huellas y trampas encontradas', SYSDATE - 30);
INSERT INTO threat_report (id_report, id_user, id_threat, location, description_thr_rep, datetime_thr)
VALUES ('TRP0000002', 'USR0003', 'THR000002', 'Área Protegida Sur', 'Avistamiento de maquinaria de tala en área protegida, deforestación avanzada', SYSDATE - 25);
INSERT INTO threat_report (id_report, id_user, id_threat, location, description_thr_rep, datetime_thr)
VALUES ('TRP0000003', 'USR0004', 'THR000003', 'Río Principal Amazonas', 'Vertimiento de químicos en el río, peces muertos observados', SYSDATE - 20);
INSERT INTO threat_report (id_report, id_user, id_threat, location, description_thr_rep, datetime_thr)
VALUES ('TRP0000004', 'USR0005', 'THR000005', 'Zona Andina Alta', 'Cazadores furtivos avistados con armas, posible caza de vicuñas', SYSDATE - 15);
INSERT INTO threat_report (id_report, id_user, id_threat, location, description_thr_rep, datetime_thr)
VALUES ('TRP0000005', 'USR0006', 'THR000006', 'Frontera Agrícola Este', 'Expansión de cultivos hacia área protegida, pérdida de hábitat', SYSDATE - 10);
INSERT INTO threat_report (id_report, id_user, id_threat, location, description_thr_rep, datetime_thr)
VALUES ('TRP0000006', 'USR0007', 'THR000008', 'Comunidad Local Oeste', 'Ataque de puma a ganado doméstico, riesgo de represalia', SYSDATE - 5);
INSERT INTO threat_report (id_report, id_user, id_threat, location, description_thr_rep, datetime_thr)
VALUES ('TRP0000007', 'USR0008', 'THR000001', 'Zona de Amortiguamiento', 'Nueva evidencia de caza furtiva, campamento abandonado encontrado', SYSDATE - 3);
INSERT INTO threat_report (id_report, id_user, id_threat, location, description_thr_rep, datetime_thr)
VALUES ('TRP0000008', 'USR0002', 'THR000003', 'Afluente del Río Principal', 'Contaminación por mercurio confirmada, análisis de agua positivo', SYSDATE - 2);
