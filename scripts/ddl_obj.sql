CREATE OR REPLACE TRIGGER trg_generar_id_esp
BEFORE INSERT ON individual FOR EACH ROW
DECLARE
    v_num number;
BEGIN
    SELECT COUNT(id_individual) + 1 INTO v_num
    FROM individual;
    :NEW.id_individual := 'ESP' || LPAD(v_num, 4, '0');
END;
/

CREATE OR REPLACE TRIGGER trg_generar_id_indv
BEFORE INSERT ON individual FOR EACH ROW
DECLARE
    v_num number;
BEGIN
    SELECT COUNT(id_individual) + 1 INTO v_num
    FROM individual;
    :NEW.id_individual := 'IND' || LPAD(v_num, 7, '0');
END;
/

CREATE OR REPLACE TRIGGER trg_generar_id_usuario
BEFORE INSERT ON usr FOR EACH ROW
DECLARE
    v_num number;
BEGIN
    SELECT COUNT(id_user) + 1 INTO v_num
    FROM usr;
    :NEW.id_user := 'USR' || LPAD(v_num, 7, '0');
END;
/
CREATE OR REPLACE TRIGGER trg_generar_id_esp_habitat
BEFORE INSERT ON specie_habitat FOR EACH ROW
DECLARE
    v_num number;
BEGIN
    SELECT COUNT(id_ind_habit) + 1 INTO v_num
   FROM specie_habitat;
   :NEW.id_ind_habit := 'SH' || LPAD(v_num, 13, '0');
END;
/

CREATE OR REPLACE TRIGGER trg_generar_id_habitat
BEFORE INSERT ON habitat FOR EACH ROW
DECLARE
   v_num number;
BEGIN
   SELECT COUNT(id_habitat) + 1 INTO v_num
   FROM habitat;
   :NEW.id_habitat := 'HAB' || LPAD(v_num, 7, '0');
END;
/

CREATE OR REPLACE TRIGGER trg_generar_id_threat
BEFORE INSERT ON threat FOR EACH ROW
DECLARE
   v_num number;
BEGIN
   SELECT COUNT(id_threat) + 1 INTO v_num
   FROM threat;
   :NEW.id_threat := 'THR' || LPAD(v_num, 7, '0');
END;
/


CREATE OR REPLACE TRIGGER trg_generar_id_treport
BEFORE INSERT ON threat_report FOR EACH ROW
DECLARE
   v_num number;
BEGIN
   SELECT COUNT(id_report) + 1 INTO v_num
   FROM threat_report;
   :NEW.id_report := 'TRP' || LPAD(v_num, 7, '0');
END;
/

CREATE OR REPLACE TRIGGER trg_generar_id_sight
BEFORE INSERT ON sighting FOR EACH ROW
DECLARE
   v_num number;
BEGIN
   SELECT COUNT(id_sighting) + 1 INTO v_num
   FROM sighting;
   :NEW.id_sighting := 'SIG' || LPAD(v_num, 7, '0');
END;

/

CREATE OR REPLACE VIEW v_amenazas_activas AS
    SELECT t.type as Amenaza, s.scientific_name as Especie
    FROM specie s
    JOIN threat t on s.id_specie = t.id_specie
    WHERE t.solved = 0;

CREATE OR REPLACE VIEW v_detalle_usuarios_roles AS
SELECT
    u.id_user,
    u.names,
    u.lastnames,
    u.names || ' ' || u.lastnames as nombre_completo,
    u.email,
    u.name_user,
    r.id_role,
    r.name_role,
    r.role_description
FROM usr u
JOIN role r ON u.id_role = r.id_role;

CREATE OR REPLACE PROCEDURE p_eliminar_usuario(
    p_id_user IN usr.id_user%TYPE
) IS
    v_count_sightings NUMBER;
    v_count_threat_reports NUMBER;
    v_user_exists NUMBER;
BEGIN
    SELECT COUNT(*) INTO v_user_exists
    FROM usr
    WHERE id_user = p_id_user;
    IF v_user_exists = 0 THEN
        RAISE_APPLICATION_ERROR(-20004, 'El usuario ' || p_id_user || ' no existe.');
    END IF;
    SELECT COUNT(*) INTO v_count_sightings
    FROM sighting
    WHERE id_user = p_id_user;
    SELECT COUNT(*) INTO v_count_threat_reports
    FROM threat_report
    WHERE id_user = p_id_user;
   
    IF v_count_sightings = 0 AND v_count_threat_reports = 0 THEN
        DELETE FROM usr WHERE id_user = p_id_user;
        COMMIT;
        DBMS_OUTPUT.PUT_LINE('Usuario ' || p_id_user || ' eliminado correctamente.');
    ELSE
        RAISE_APPLICATION_ERROR(-20003,
            'No se puede eliminar el usuario ' || p_id_user ||
            ' porque tiene ' || v_count_sightings || ' avistamientos y ' ||
            v_count_threat_reports || ' reportes de amenazas asociados.');
    END IF;
END p_eliminar_usuario;

/

CREATE OR REPLACE TRIGGER tr_standardize_scientific_name
BEFORE INSERT OR UPDATE ON SPECIE
FOR EACH ROW
BEGIN
    :NEW.SCIENTIFIC_NAME := INITCAP(LOWER(:NEW.SCIENTIFIC_NAME));
END;

/

CREATE OR REPLACE TRIGGER tr_update_individual_last_sighting
    AFTER INSERT ON sighting
    FOR EACH ROW
BEGIN
    UPDATE individual
    SET last_sighting = :NEW.datetime
    WHERE id_individual = :NEW.id_individual;
   
    DBMS_OUTPUT.PUT_LINE('Último avistamiento actualizado para el individuo: ' || :NEW.id_individual);
END tr_update_individual_last_sighting;
/

-- ============================================================
-- PROCEDIMIENTOS DE INSERCIÓN PARA CADA TABLA DEL ESQUEMA
-- ============================================================

create or replace PROCEDURE p_insertar_indv(
    p_gender IN individual.gender%TYPE,
    p_approx_age IN individual.approx_age%TYPE,
    p_health IN individual.health_status%TYPE,
    p_id_hab IN habitat.id_habitat%TYPE,
    p_id_sp IN specie.id_specie%TYPE,
    p_start IN specie_habitat.start_date_ind%TYPE DEFAULT SYSDATE,
    p_end IN specie_habitat.end_date_ind%TYPE DEFAULT ADD_MONTHS(SYSDATE, 12),
    p_msg OUT varchar2
) IS
    v_ind_hab individual.id_ind_habit%TYPE;
BEGIN
    BEGIN
        SELECT id_ind_habit 
        INTO v_ind_hab
        FROM specie_habitat 
        WHERE id_habitat = p_id_hab AND id_specie = p_id_sp;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            -- Si no se encuentra, insertamos un nuevo registro y obtenemos el id_ind_habit
            INSERT INTO specie_habitat (id_habitat, id_specie, start_date_ind, end_date_ind)
            VALUES (p_id_hab, p_id_sp, p_start, p_end)
            RETURNING id_ind_habit INTO v_ind_hab;
    END;
    INSERT INTO individual
    VALUES ('1', v_ind_hab, p_gender, p_approx_age, p_health, SYSDATE, null);
    COMMIT;
    p_msg := 'Success';
    EXCEPTION
        WHEN OTHERS THEN
            ROLLBACK;
            p_msg := SQLERRM;
END;

/

CREATE OR REPLACE PROCEDURE p_insertar_habitat(
    p_name_habit IN habitat.name_habit%TYPE,
    p_type_habit IN habitat.type_habit%TYPE,
    p_description_habit IN habitat.description_habit%TYPE DEFAULT NULL,
    p_msg OUT VARCHAR2
) IS
BEGIN
    INSERT INTO habitat (id_habitat, name_habit, type_habit, description_habit)
    VALUES (NULL, p_name_habit, p_type_habit, p_description_habit);
    COMMIT;
    p_msg := 'Success';
EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        p_msg := SQLERRM;
END p_insertar_habitat;
/

CREATE OR REPLACE PROCEDURE p_insertar_specie(
    p_scientific_name IN specie.scientific_name%TYPE,
    p_common_name IN specie.common_name%TYPE,
    p_risk_category IN specie.risk_category%TYPE,
    p_estimated_population IN specie.estimated_population%TYPE DEFAULT NULL,
    p_description_esp IN specie.description_esp%TYPE DEFAULT NULL,
    p_msg OUT VARCHAR2
) IS
BEGIN
    INSERT INTO specie (id_specie, scientific_name, common_name, risk_category, estimated_population, description_esp)
    VALUES (NULL, p_scientific_name, p_common_name, p_risk_category, p_estimated_population, p_description_esp);
    COMMIT;
    p_msg := 'Especie insertada correctamente';
EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        p_msg := SQLERRM;
END p_insertar_specie;
/

CREATE OR REPLACE PROCEDURE p_insertar_threat(
    p_id_specie IN threat.id_specie%TYPE,
    p_type IN threat.type%TYPE,
    p_description_thr IN threat.description_thr%TYPE DEFAULT NULL,
    p_solved IN threat.solved%TYPE DEFAULT 0,
    p_id_user IN threat_report.id_user%TYPE DEFAULT NULL,
    p_location IN threat_report.location%TYPE DEFAULT NULL,
    p_description_thr_rep IN threat_report.description_thr_rep%TYPE DEFAULT NULL,
    p_datetime_thr IN VARCHAR2 DEFAULT NULL,
    p_new_id OUT threat.id_threat%TYPE,
    p_msg OUT VARCHAR2
) IS
    v_datetime threat_report.datetime_thr%TYPE;
    v_new threat.id_threat%TYPE;
BEGIN
    -- Insert threat record
    INSERT INTO threat (id_threat, id_specie, type, description_thr, solved)
    VALUES (NULL, p_id_specie, p_type, p_description_thr, p_solved)
    RETURNING id_threat INTO v_new;
    p_new_id := v_new;
    -- If threat_report data is provided, insert threat_report record
    IF p_id_user IS NOT NULL AND p_location IS NOT NULL THEN
        IF p_datetime_thr IS NOT NULL THEN
            v_datetime := TO_DATE(p_datetime_thr, 'YYYY-MM-DD');
        ELSE
            v_datetime := SYSDATE;
        END IF;
        
        INSERT INTO threat_report (id_report, id_user, id_threat, location, description_thr_rep, datetime_thr)
        VALUES (NULL, p_id_user, v_new, p_location, p_description_thr_rep, v_datetime);
    END IF;
    
    COMMIT;
    p_msg := 'Amenaza y reporte insertados correctamente';
EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        p_new_id := NULL;
        p_msg := SQLERRM;
END p_insertar_threat;
/

CREATE OR REPLACE PROCEDURE p_insertar_threat_report(
    p_id_user IN threat_report.id_user%TYPE,
    p_id_threat IN threat_report.id_threat%TYPE,
    p_location IN threat_report.location%TYPE,
    p_description_thr_rep IN threat_report.description_thr_rep%TYPE DEFAULT NULL,
    p_datetime_thr IN VARCHAR2 DEFAULT NULL,
    p_msg OUT VARCHAR2
) IS
    v_datetime threat_report.datetime_thr%TYPE;
BEGIN
    IF p_datetime_thr IS NOT NULL THEN
        v_datetime := TO_DATE(p_datetime_thr, 'YYYY-MM-DDTHH24:MI');
    ELSE
        v_datetime := SYSDATE;
    END IF;
    
    INSERT INTO threat_report (id_report, id_user, id_threat, location, description_thr_rep, datetime_thr)
    VALUES (NULL, p_id_user, p_id_threat, p_location, p_description_thr_rep, v_datetime);
    COMMIT;
    p_msg := 'Success';
EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        p_msg := SQLERRM;
END p_insertar_threat_report;
/

CREATE OR REPLACE PROCEDURE p_insertar_sighting(
    p_id_individual IN sighting.id_individual%TYPE,
    p_id_user IN sighting.id_user%TYPE,
    p_coordinates IN sighting.coordinates%TYPE,
    p_notes IN sighting.notes%TYPE DEFAULT NULL,
    p_datetime IN sighting.datetime%TYPE DEFAULT SYSDATE,
    p_msg OUT VARCHAR2
) IS
BEGIN
    INSERT INTO sighting (id_sighting, id_individual, id_user, datetime, coordinates, notes)
    VALUES (NULL, p_id_individual, p_id_user, p_datetime, p_coordinates, p_notes);
    COMMIT;
    p_msg := 'Success';
EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        p_msg := SQLERRM;
END p_insertar_sighting;
/

CREATE OR REPLACE PROCEDURE p_insertar_usuario(
    p_name_user IN usr.name_user%TYPE,
    p_passwd IN usr.passwd%TYPE,
    p_email IN usr.email%TYPE,
    p_names IN usr.names%TYPE DEFAULT NULL,
    p_lastnames IN usr.lastnames%TYPE DEFAULT NULL,
    p_id_role IN usr.id_role%TYPE DEFAULT 'G',
    p_msg OUT VARCHAR2
) IS
BEGIN
    INSERT INTO usr (id_user, id_role, name_user, passwd, email, names, lastnames)
    VALUES (NULL, p_id_role, p_name_user, p_passwd, p_email, p_names, p_lastnames);
    COMMIT;
    p_msg := 'Success';
EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        p_msg := SQLERRM;
END p_insertar_usuario;
/

CREATE OR REPLACE PROCEDURE p_insertar_role(
    p_name_role IN role.name_role%TYPE,
    p_role_description IN role.role_description%TYPE DEFAULT NULL,
    p_msg OUT VARCHAR2
) IS
BEGIN
    INSERT INTO role (id_role, name_role, role_description)
    VALUES (NULL, p_name_role, p_role_description);
    COMMIT;
    p_msg := 'Success';
EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        p_msg := SQLERRM;
END p_insertar_role;
/



-- ============================================================
-- PROCEDIMIENTOS DE ACTUALIZACIÓN PARA CADA TABLA DEL ESQUEMA
-- ============================================================

CREATE OR REPLACE PROCEDURE p_upd_habitat(
    p_id_habitat IN habitat.id_habitat%TYPE,
    p_name_habit IN habitat.name_habit%TYPE DEFAULT NULL,
    p_type_habit IN habitat.type_habit%TYPE DEFAULT NULL,
    p_description_habit IN habitat.description_habit%TYPE DEFAULT NULL,
    p_msg OUT VARCHAR2
) IS
BEGIN
    UPDATE habitat
    SET
        name_habit = COALESCE(p_name_habit, name_habit),
        type_habit = COALESCE(p_type_habit, type_habit),
        description_habit = COALESCE(p_description_habit, description_habit)
    WHERE id_habitat = p_id_habitat;
    COMMIT;
    p_msg := 'Success';
EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        p_msg := SQLERRM;
END p_upd_habitat;
/

CREATE OR REPLACE PROCEDURE p_upd_specie(
    p_id_specie IN specie.id_specie%TYPE,
    p_scientific_name IN specie.scientific_name%TYPE DEFAULT NULL,
    p_common_name IN specie.common_name%TYPE DEFAULT NULL,
    p_risk_category IN specie.risk_category%TYPE DEFAULT NULL,
    p_estimated_population IN specie.estimated_population%TYPE DEFAULT NULL,
    p_description_esp IN specie.description_esp%TYPE DEFAULT NULL,
    p_msg OUT VARCHAR2
) IS
BEGIN
    UPDATE specie
    SET
        scientific_name = COALESCE(p_scientific_name, scientific_name),
        common_name = COALESCE(p_common_name, common_name),
        risk_category = COALESCE(p_risk_category, risk_category),
        estimated_population = COALESCE(p_estimated_population, estimated_population),
        description_esp = COALESCE(p_description_esp, description_esp)
    WHERE id_specie = p_id_specie;
    COMMIT;
    p_msg := 'Success';
EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        p_msg := SQLERRM;
END p_upd_specie;
/

CREATE OR REPLACE PROCEDURE p_upd_threat(
    p_id_threat IN threat.id_threat%TYPE,
    p_id_specie IN threat.id_specie%TYPE DEFAULT NULL,
    p_type IN threat.type%TYPE DEFAULT NULL,
    p_description_thr IN threat.description_thr%TYPE DEFAULT NULL,
    p_solved IN threat.solved%TYPE DEFAULT NULL,
    p_msg OUT VARCHAR2
) IS
BEGIN
    UPDATE threat
    SET
        id_specie = COALESCE(p_id_specie, id_specie),
        type = COALESCE(p_type, type),
        description_thr = COALESCE(p_description_thr, description_thr),
        solved = COALESCE(p_solved, solved)
    WHERE id_threat = p_id_threat;
    COMMIT;
    p_msg := 'Success';
EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        p_msg := SQLERRM;
END p_upd_threat;
/

CREATE OR REPLACE PROCEDURE p_upd_sighting(
    p_id_sighting IN sighting.id_sighting%TYPE,
    p_id_individual IN sighting.id_individual%TYPE DEFAULT NULL,
    p_id_user IN sighting.id_user%TYPE DEFAULT NULL,
    p_coordinates IN sighting.coordinates%TYPE DEFAULT NULL,
    p_notes IN sighting.notes%TYPE DEFAULT NULL,
    p_datetime IN sighting.datetime%TYPE DEFAULT NULL,
    p_msg OUT VARCHAR2
) IS
BEGIN
    UPDATE sighting
    SET
        id_individual = COALESCE(p_id_individual, id_individual),
        id_user = COALESCE(p_id_user, id_user),
        coordinates = COALESCE(p_coordinates, coordinates),
        notes = COALESCE(p_notes, notes),
        datetime = COALESCE(p_datetime, datetime)
    WHERE id_sighting = p_id_sighting;
    COMMIT;
    p_msg := 'Success';
EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        p_msg := SQLERRM;
END p_upd_sighting;
/

CREATE OR REPLACE PROCEDURE p_upd_usuario(
    p_id_user IN usr.id_user%TYPE,
    p_id_role IN usr.id_role%TYPE DEFAULT NULL,
    p_name_user IN usr.name_user%TYPE DEFAULT NULL,
    p_passwd IN usr.passwd%TYPE DEFAULT NULL,
    p_email IN usr.email%TYPE DEFAULT NULL,
    p_names IN usr.names%TYPE DEFAULT NULL,
    p_lastnames IN usr.lastnames%TYPE DEFAULT NULL,
    p_msg OUT VARCHAR2
) IS
BEGIN
    UPDATE usr
    SET
        id_role = COALESCE(p_id_role, id_role),
        name_user = COALESCE(p_name_user, name_user),
        passwd = COALESCE(p_passwd, passwd),
        email = COALESCE(p_email, email),
        names = COALESCE(p_names, names),
        lastnames = COALESCE(p_lastnames, lastnames)
    WHERE id_user = p_id_user;
    COMMIT;
    p_msg := 'Success';
EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        p_msg := SQLERRM;
END p_upd_usuario;
/

CREATE OR REPLACE PROCEDURE p_upd_role(
    p_id_role IN role.id_role%TYPE,
    p_name_role IN role.name_role%TYPE DEFAULT NULL,
    p_role_description IN role.role_description%TYPE DEFAULT NULL,
    p_msg OUT VARCHAR2
) IS
BEGIN
    UPDATE role
    SET
        name_role = COALESCE(p_name_role, name_role),
        role_description = COALESCE(p_role_description, role_description)
    WHERE id_role = p_id_role;
    COMMIT;
    p_msg := 'Success';
EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        p_msg := SQLERRM;
END p_upd_role;
/

CREATE OR REPLACE PROCEDURE p_upd_threat_report(
    p_id_report IN threat_report.id_report%TYPE,
    p_id_user IN threat_report.id_user%TYPE DEFAULT NULL,
    p_id_threat IN threat_report.id_threat%TYPE DEFAULT NULL,
    p_location IN threat_report.location%TYPE DEFAULT NULL,
    p_description_thr_rep IN threat_report.description_thr_rep%TYPE DEFAULT NULL,
    p_datetime_thr IN threat_report.datetime_thr%TYPE DEFAULT NULL,
    p_msg OUT VARCHAR2
) IS
BEGIN
    UPDATE threat_report
    SET
        id_user = COALESCE(p_id_user, id_user),
        id_threat = COALESCE(p_id_threat, id_threat),
        location = COALESCE(p_location, location),
        description_thr_rep = COALESCE(p_description_thr_rep, description_thr_rep),
        datetime_thr = COALESCE(p_datetime_thr, datetime_thr)
    WHERE id_report = p_id_report;
    COMMIT;
    p_msg := 'Success';
EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        p_msg := SQLERRM;
END p_upd_threat_report;
/

CREATE OR REPLACE PROCEDURE p_upd_indv(p_id_indv IN individual.id_individual%TYPE,
p_approx_age IN individual.approx_age%TYPE DEFAULT NULL,
p_health_status IN individual.health_status%TYPE DEFAULT NULL,
p_id_habitat IN habitat.id_habitat%TYPE DEFAULT NULL)
IS
        v_ind_habit specie_habitat.id_ind_habit%TYPE;
BEGIN
    UPDATE individual
    SET 
        approx_age      = COALESCE(p_approx_age, approx_age),
        health_status = COALESCE(p_health_status, health_status)
    WHERE id_individual = p_id_indv;
    
    IF (p_id_habitat IS NOT NULL) THEN
        SELECT id_ind_habit INTO v_ind_habit
        FROM individual
        WHERE id_individual = p_id_indv;
        UPDATE specie_habitat
        SET id_habitat = p_id_habitat
        WHERE id_ind_habit = v_ind_habit;
        END IF;
END;

/