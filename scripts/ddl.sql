create table habitat (
   id_habitat        char(10) not null,
   description_habit varchar2(300) not null,
   name_habit        varchar2(100) not null,
   type_habit        varchar2(50) not null,
   constraint pk_habitat primary key ( id_habitat )
);

create table individual (
   id_individual char(10) not null,
   id_ind_habit  char(15) not null,
   gender        char(1) not null,
   approx_age    integer not null,
   health_status varchar2(250) not null,
   register_date date not null,
   last_sighting date null,
   constraint pk_individual primary key ( id_individual )
);


create table role (
   id_role          char(1) not null,
   name_role        varchar2(20) not null,
   role_description varchar2(100) not null,
   constraint pk_role primary key ( id_role )
);

create table sighting (
   id_sighting   char(10) not null,
   id_individual char(10) not null,
   id_user       char(10) not null,
   datetime      date not null,
   coordinates   varchar2(100) not null,
   notes         varchar2(300) not null,
   constraint pk_sighting primary key ( id_sighting )
);

create table specie (
   id_specie            char(10) not null,
   scientific_name      varchar2(150) not null,
   common_name          varchar2(100) not null,
   risk_category        varchar2(250) not null,
   estimated_population number(10) not null,
   description_esp      varchar2(300) not null,
   constraint pk_specie primary key ( id_specie )
);

create table specie_habitat (
   id_ind_habit   char(15) not null,
   id_habitat     char(10) not null,
   id_specie      char(10) not null,
   start_date_ind date not null,
   end_date_ind   date not null,
   constraint pk_specie_habitat primary key ( id_ind_habit )
);

create table threat (
   id_threat       char(10) not null,
   id_specie       char(10) not null,
   type            varchar2(50) not null,
   description_thr varchar2(300) not null,
   solved          smallint not null,
   constraint pk_threat primary key ( id_threat )
);

create table threat_report (
   id_report           char(10) not null,
   id_user             char(10) not null,
   id_threat           char(10) not null,
   location            varchar2(150) not null,
   description_thr_rep varchar2(300) not null,
   datetime_thr        date not null,
   constraint pk_threat_report primary key ( id_report )
);

create table usr (
   id_user   char(10) not null,
   id_role   char(1) not null,
   name_user varchar2(100) not null,
   passwd    varchar2(100) not null,
   email     varchar2(100) not null,
   names     varchar2(50) not null,
   lastnames varchar2(50) not null,
   constraint pk_usr primary key ( id_user )
);


alter table individual
   add constraint fk_individual_specie_habitat foreign key ( id_ind_habit )
      references specie_habitat ( id_ind_habit );

alter table sighting
   add constraint fk_sighting_individua_individu foreign key ( id_individual )
      references individual ( id_individual );

alter table sighting
   add constraint fk_sighting_users_rep_usr foreign key ( id_user )
      references usr ( id_user );

alter table specie_habitat
   add constraint fk_specie_h_habitats__habitat foreign key ( id_habitat )
      references habitat ( id_habitat );

alter table specie_habitat
   add constraint fk_specie_h_species_i_specie foreign key ( id_specie )
      references specie ( id_specie );

alter table threat
   add constraint fk_threat_species_h_specie foreign key ( id_specie )
      references specie ( id_specie );

alter table threat_report
   add constraint fk_threat_r_threats_h_usr foreign key ( id_user )
      references usr ( id_user );

alter table threat_report
   add constraint fk_threat_r_users_rep_threat foreign key ( id_threat )
      references threat ( id_threat );

alter table usr
   add constraint fk_usr_relations_role foreign key ( id_role )
      references role ( id_role );