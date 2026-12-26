// Dot Body: what the part names of the big list mean. For every part: a plain name, the pieces of the 3D body that show it, and, where the piece is much larger than the spot, a point to look at.
// One line each: id; plain name; layer letter and pieces (* stands for anything); point, a piece or a place of the list (z). Layers: m muscles, s bones and bands, n nerves, o organs, a arteries, v veins.
// Muscles that are not in here have their name and their piece in partinfo.js.
(root => {
const T = {}; for (const l of `
bon:acetabulum;hip socket;s Acetabular labrum,Transverse acetabular ligament
bon:acromion;roof of the shoulder;s Acromioclavicular ligament,Coraco-acromial ligament
bon:aiis;front corner of the hip bone;;s Descending part of iliofemoral ligament
bon:asis;front point of the hip bone;;m Tensor fasciae latae
bon:c2_dens;second neck bone;s Axis (C2),Atlas (C1)
bon:calcaneus;heel bone;s Calcaneus
bon:cervical_rib;extra rib at the neck;s First rib,Vertebra C7
bon:cervical_vertebra;neck bones;s Vertebra C3,Vertebra C4,Vertebra C5,Vertebra C6,Vertebra C7
bon:clavicle;collarbone;s Clavicle
bon:coccyx;tailbone;s Coccyx
bon:cuboid;outer midfoot bone;s Cuboid bone
bon:cuneiform;midfoot bones;s *cuneiform bone
bon:distal_radius;lower end of the forearm bone;s Radius;s Dorsal radiocarpal ligament
bon:radius_distal;lower end of the forearm bone;s Radius;s Dorsal radiocarpal ligament
bon:femoral_head;ball of the hip;s Ligament of head of femur,Acetabular labrum
bon:femoral_neck;neck of the thigh bone;s Zona orbicularis;s Zona orbicularis
bon:femur_neck;neck of the thigh bone;s Zona orbicularis;s Zona orbicularis
bon:femur;thigh bone;s Femur
bon:femur_shaft;shaft of the thigh bone;s Femur
bon:femur_distal;lower end of the thigh bone;;s Anterior cruciate ligament
bon:femur_lateral_condyle;outer end of the thigh bone at the knee;s Lateral meniscus;s Lateral meniscus
bon:femur_lateral_epicondyle;outer knob of the knee;;z kneeout
bon:femur_lesser_trochanter;inner knob of the thigh bone;;s Pubofemoral ligament
bon:femur_medial_condyle;inner end of the thigh bone at the knee;s Medial meniscus;s Medial meniscus
bon:femur_trochanter;bony point at the side of the hip;;z gluteal-medius
bon:greater_trochanter;bony point at the side of the hip;;z gluteal-medius
bon:fibula;outer lower leg bone;s Fibula
bon:fibula_head;top of the outer lower leg bone;s Anterior ligament of fibular head,Posterior ligament of fibular head
bon:finger_growth_plate;growth zone of a finger bone;s Proximal phalanx of third finger of hand
bon:first_rib;top rib;s First rib
bon:rib_1;top rib;s First rib
bon:foot;foot bones;s Calcaneus,Talus,Navicular bone,Cuboid bone,*cuneiform bone,*metatarsal bone
bon:greater_tuberosity;top of the upper arm bone;;s Transverse humeral ligament
bon:growth_plate;growth zones of the long bones;s Femur,Tibia
bon:growth_plate_femur;growth zone at the top of the thigh bone;;s Zona orbicularis
bon:hamate;hook-shaped wrist bone;s Hamate bone
bon:hand;hand bones;s *metacarpal bone,*finger of hand
bon:hip;hip bones;s Hip bone
bon:humeral_growth_plate;growth zone at the top of the arm;;s Glenoid labrum
bon:humeral_head;ball of the shoulder;s Glenoid labrum;s Glenoid labrum
bon:humerus;upper arm bone;s Humerus
bon:humerus_distal;lower end of the upper arm bone;;s Radial collateral ligament
bon:iliac_crest;top edge of the hip bone;s Hip bone
bon:ischial_tuberosity;sit bone;;z sitbone
bon:l1;top low back bone;s Vertebra L1
bon:l5_pars;small bridge of the lowest back bone;s Vertebra L5
bon:lumbar_spinous_process;bony points of the low back;s Interspinous ligaments,Vertebra L4,Vertebra L5
bon:lumbar_vertebra;low back bones;s Vertebra L*
bon:lunate;middle wrist bone;s Lunate bone
bon:medial_epicondyle;inner bump of the elbow;;z elbowin
bon:metacarpal_1;hand bone to the thumb;s First metacarpal bone
bon:metacarpal_5;hand bone to the little finger;s Fifth metacarpal bone
bon:metacarpal_base;base of the hand bones;s Dorsal carpometacarpal ligaments,Palmar carpometacarpal ligaments
bon:metatarsal;long foot bones;s *metatarsal bone
bon:metatarsal1;foot bone to the big toe;s First metatarsal bone
bon:metatarsal2;foot bone to the second toe;s Second metatarsal bone
bon:metatarsal3;foot bone to the third toe;s Third metatarsal bone
bon:metatarsal4;foot bone to the fourth toe;s Fourth metatarsal bone
bon:metatarsal5;foot bone to the little toe;s Fifth metatarsal bone
bon:navicular;inner midfoot bone;s Navicular bone
bon:navicular_accessory;extra inner midfoot bone;s Navicular bone
bon:olecranon;tip of the elbow;;z elbowtip
bon:patella;kneecap;s Patella
bon:patella_lower_pole;lower tip of the kneecap;s Patella;z kneebelow
bon:patella_upper_pole;upper edge of the kneecap;s Patella
bon:pelvis;pelvis;s Hip bone,Sacrum
bon:pelvis_front;front of the pelvis;s Pubic symphysis,Hip bone;s Pubic symphysis
bon:phalanx_hand;finger bones;s *phalanx of * finger of hand
bon:phalanx_tip;end bone of a finger;s Distal phalanx of * finger of hand
bon:phalanx_toe;toe bones;s *phalanx of * finger of foot
bon:pisiform;small round wrist bone;s Pisiform bone
bon:pubic_ramus;lower front of the pelvis;s Obturator membrane;s Pubic symphysis
bon:pubis;pubic bone;s Pubic symphysis,Interpubic disc
bon:radial_head;top of the forearm bone at the elbow;s Annular ligament of radius
bon:radial_tuberosity;anchor of the biceps on the forearm bone;;s Quadrate ligament
bon:radius;forearm bone, thumb side;s Radius
bon:rib;ribs;s *rib
bon:ribs;ribs;s *rib
bon:sacrum;base of the spine;s Sacrum
bon:scaphoid;wrist bone below the thumb;s Scaphoid bone
bon:scapula;shoulder blade;s Scapula
bon:sesamoid;small bones under the big toe joint;s Sesamoid bones of foot
bon:sesamoid_hallux;small bones under the big toe joint;s Sesamoid bones of foot
bon:skull;skull;s Skull
bon:spine;spine;s Vertebra *,Axis (C2),Atlas (C1)
bon:sternum;breastbone;s *sternum
bon:talus;ankle bone;s Talus
bon:thoracic_spine;upper back bones;s Vertebra T*
bon:thoracic_vertebra;upper back bones;s Vertebra T*
bon:tibia;shin bone;s Tibia
bon:tibia_plateau;top of the shin bone;s Medial meniscus,Lateral meniscus;s Posterior cruciate ligament
bon:tibia_proximal;top of the shin bone;;s Posterior cruciate ligament
bon:tibial_tuberosity;bump below the kneecap;;z kneebelow
bon:triquetrum;wrist bone, little finger side;s Triquetrum bone
bon:ulna;forearm bone, little finger side;s Ulna
bon:vertebra;bones of the spine;s Vertebra *
bon:xiphoid;tip of the breastbone;s Xiphoid process
nrv:accessory;nerve to the big shoulder muscle;n Accessory nerve (XI)
nrv:anterior_interosseous;deep front forearm nerve;n Anterior interosseous nerve of forearm
nrv:autonomic;automatic nerves, for heartbeat, sweat and gut;n Sympathetic trunk,Vagus nerve (X)
nrv:axillary;nerve around the shoulder cap;n Axillary nerve,Muscular branches of axillary nerve,Superior lateral brachial cutaneous nerve
nrv:baxter;small nerve under the heel;n Lateral plantar nerve
nrv:brachial_plexus;bundle of nerves from the neck to the arm;n *brachial plexus
nrv:c1;first neck nerve root;n Spinal cord;s Atlas (C1)
nrv:c2;second neck nerve root;s Axis (C2);s Axis (C2)
nrv:c3;third neck nerve root;s Intervertebral disc C2-C3;s Vertebra C3
nrv:c4;fourth neck nerve root;s Intervertebral disc C3-C4;s Vertebra C4
nrv:c5;fifth neck nerve root;s Intervertebral disc C4-C5,Vertebra C5;s Vertebra C5
nrv:c6;sixth neck nerve root;s Intervertebral disc C5-C6,Vertebra C6;s Vertebra C6
nrv:c7;seventh neck nerve root;s Intervertebral disc C6-C7,Vertebra C7;s Vertebra C7
nrv:c8;eighth neck nerve root;s Intervertebral disc C7-T1;s Vertebra C7
nrv:cauda_equina;nerve bundle at the bottom of the spine;n Cauda equina
nrv:cluneal;skin nerves over the top of the buttock;;z sacrum
nrv:common_fibular;nerve around the outer knee;n Common fibular nerve
nrv:deep_fibular;nerve that lifts the foot;n Deep fibular nerve,Muscular branches of deep fibular nerve,Dorsal digital branches of deep fibular nerve
nrv:deep_ulnar;deep hand branch of the ulnar nerve;n Deep branch of ulnar nerve
nrv:digital_hand;small finger nerves;n *palmar digital branches of*
nrv:dorsal_scapular;nerve to the muscles between the shoulder blades;n Dorsal scapular nerve
nrv:dorsal_ulnar;skin nerve on the back of the hand, little finger side;n Dorsal branch of ulnar nerve
nrv:facial;face muscle nerve;n Facial nerve (VII)
nrv:femoral;front thigh nerve;n Femoral nerve,Anterior cutaneous branches of femoral nerve
nrv:genitofemoral;nerve to the groin and genitals;n Genitofemoral nerve,*branch of genitofemoral nerve
nrv:great_auricular;skin nerve below the ear;;m Sternocleidomastoid muscle
nrv:greater_occipital;nerve at the back of the head;;z skullbase
nrv:lesser_occipital;nerve behind the ear;;z skullbase
nrv:iliohypogastric;nerve along the lower belly wall;n Iliohypogastric nerve
nrv:ilioinguinal;nerve along the groin;n Ilio-inguinal nerve
nrv:inferior_gluteal;nerve to the big buttock muscle;;m Piriformis muscle
nrv:infrapatellar;small skin nerve below the kneecap;n Infrapatellar branch of saphenous nerve
nrv:intercostal;nerves between the ribs;n Intercostal nerves
nrv:interdigital_foot;small nerves between the toes;n *plantar digital branches*
nrv:l1;first low back nerve root;s Vertebra L1;s Vertebra L1
nrv:l2;second low back nerve root;s Vertebra L2;s Vertebra L2
nrv:l3;third low back nerve root;s Vertebra L3,Intervertebral disc L3-L4;s Vertebra L3
nrv:l4;fourth low back nerve root;s Vertebra L4,Intervertebral disc L4-L5;s Vertebra L4
nrv:l5;fifth low back nerve root;s Vertebra L5,Intervertebral disc L5-S1;s Vertebra L5
nrv:lateral_antebrachial_cutaneous;skin nerve of the outer forearm;n Lateral antebrachial cutaneous nerve
nrv:lateral_femoral_cutaneous;skin nerve of the outer thigh;n Lateral femoral cutaneous nerve
nrv:lateral_pectoral;nerve to the chest muscle;n Lateral pectoral nerve
nrv:lateral_plantar;outer sole nerve;n Lateral plantar nerve,Common plantar digital branches of lateral plantar nerve
nrv:long_thoracic;nerve to the muscle that holds the shoulder blade;n Long thoracic nerve
nrv:lumbosacral_plexus;nerve bundle from the low back to the leg;n Femoral nerve,Obturator nerve,Sciatic nerve;s Interosseous sacro-iliac ligament
nrv:medial_antebrachial_cutaneous;skin nerve of the inner forearm;n Medial antebrachial cutaneous nerve,*branch of medial antebrachial cutaneous nerve
nrv:medial_calcaneal;skin nerve of the inner heel;n Tibial nerve;z heel
nrv:medial_pectoral;nerve to the chest muscles;n Medial pectoral nerve
nrv:medial_plantar;inner sole nerve;n Medial plantar nerve,Common plantar digital branches of medial plantar nerve
nrv:median;middle nerve of the arm and hand;n Median nerve,Muscular branches of median nerve,*palmar digital branches of median nerve
nrv:musculocutaneous;nerve to the biceps;n Musculocutaneous nerve,Lateral antebrachial cutaneous nerve
nrv:obturator;inner thigh nerve;n Obturator nerve,*branch of obturator nerve
nrv:palmar_cutaneous_median;skin nerve of the palm;n Palmar branch of median nerve
nrv:phrenic;nerve to the breathing muscle;;m Scalenus anterior muscle
nrv:posterior_femoral_cutaneous;skin nerve of the back of the thigh;n Posterior femoral cutaneous nerve
nrv:posterior_interosseous;deep back forearm nerve;n Posterior interosseous nerve of forearm,Deep branch of radial nerve
nrv:pudendal;nerve of the pelvic floor;;m Pubococcygeus muscle
nrv:radial;nerve along the back of the arm;n Radial nerve,Muscular branches of radial nerve,Deep branch of radial nerve,Superficial branch of radial nerve
nrv:s1;top nerve root of the pelvis bone;s Intervertebral disc L5-S1,Sacrum;s Intervertebral disc L5-S1
nrv:s2_s4;lowest nerve roots, for bladder and bowel;n Cauda equina;s Sacrum
nrv:saphenous;inner leg skin nerve;n Saphenous nerve,*branch* of saphenous nerve
nrv:sciatic;big nerve down the back of the leg;n Sciatic nerve
nrv:spinal_cord;spinal cord;n Spinal cord
nrv:subscapular;nerves under the shoulder blade;n *subscapular nerve
nrv:superficial_fibular;outer shin nerve;n Superficial fibular nerve,*dorsal cutaneous nerve of foot
nrv:superficial_radial;skin nerve on the thumb side of the wrist;n Superficial branch of radial nerve
nrv:superior_gluteal;nerve to the side hip muscles;n Superior gluteal nerve
nrv:suprascapular;nerve at the top of the shoulder blade;n Suprascapular nerve
nrv:sural;skin nerve of the outer calf and foot;n Sural nerve,Medial sural cutaneous nerve
nrv:t1;top rib nerve root;s Vertebra T1;s Vertebra T1
nrv:t2_t12;nerve roots of the upper back;n Intercostal nerves
nrv:thoracodorsal;nerve to the big back muscle;n Thoracodorsal nerve
nrv:tibial;nerve behind the knee to the sole;n Tibial nerve
nrv:trigeminal;feeling nerve of the face;n Trigeminal nerve (V),Ophthalmic nerve,Maxillary nerve,Mental nerve,Inferior alveolar nerve
nrv:ulnar;funny bone nerve;n Ulnar nerve,Muscular branches of ulnar nerve,Superficial branch of ulnar nerve,Deep branch of ulnar nerve
nrv:vagus;long nerve from the brain to the belly;n Vagus nerve (X)
jnt:acromioclavicular;joint on top of the shoulder;s Acromioclavicular ligament,Articular * of acromioclavicular joint
jnt:ankle;ankle joint;s Talus,Anterior tibiofibular ligament
jnt:talocrural;ankle joint;s Talus,Anterior tibiofibular ligament
jnt:atlantoaxial;joint of the top two neck bones;s Atlas (C1),Axis (C2)
jnt:upper_cervical;top neck joints;s Atlas (C1),Axis (C2)
jnt:ball_of_foot;joints at the ball of the foot;s Plantar metatarsophalangeal ligaments,Collateral metatarsophalangeal ligaments
jnt:big_toe;big toe joint;s Proximal phalanx of first finger of foot,First metatarsal bone;z bigtoe
jnt:mtp1;big toe joint;s Proximal phalanx of first finger of foot,First metatarsal bone;z bigtoe
jnt:first_mtp;big toe joint;s Proximal phalanx of first finger of foot,First metatarsal bone;z bigtoe
jnt:c2c3_facet;small joint high in the neck;s Axis (C2),Vertebra C3
jnt:calcaneocuboid;outer midfoot joint;s Calcaneocuboid ligament,Dorsal calcaneocuboid ligament,Plantar calcaneocuboid ligament,Cuboid bone
jnt:calcaneonavicular;bridge between heel and midfoot;s Calcaneonavicular ligament,Plantar calcaneonavicular ligament
jnt:carpal_tunnel;tunnel at the wrist;m Flexor retinaculum of wrist
jnt:carpometacarpal;joints at the base of the hand bones;s Dorsal carpometacarpal ligaments,Palmar carpometacarpal ligaments
jnt:cervical;neck joints;s Vertebra C*,Axis (C2)
jnt:cervical_facet;small joints of the neck;s Vertebra C*
jnt:neck;neck joints;s Vertebra C*,Axis (C2)
jnt:cervical_foramen;openings for the neck nerves;s Vertebra C5,Vertebra C6,Vertebra C7
jnt:cervicothoracic;joint between neck and upper back;s Vertebra C7,Vertebra T1
jnt:costosternal;joints of ribs and breastbone;s Costal cartilage of *
jnt:costotransverse;joints of ribs and spine;s Costotransverse ligament
jnt:costovertebral;joints of ribs and spine;s Costotransverse ligament,Radiate ligament of head of rib
jnt:first_costovertebral;joint of the top rib and the spine;s First rib,Vertebra T1
jnt:dip;end joints of the fingers;s Distal phalanx of * finger of hand
jnt:distal_tibiofibular;joint above the ankle;s *tibiofibular ligament
jnt:elbow;elbow joint;s Radial collateral ligament,Ulnar collateral ligament,Annular ligament of radius
jnt:finger;finger joints;s Collateral interphalangeal ligaments of hand,Palmar interphalangeal ligaments
jnt:finger_end;end joints of the fingers;s Distal phalanx of * finger of hand
jnt:finger_middle;middle joints of the fingers;s Middle phalanx of * finger of hand
jnt:pip;middle joints of the fingers;s Middle phalanx of * finger of hand
jnt:fingers;finger joints;s Collateral interphalangeal ligaments of hand,Palmar interphalangeal ligaments,Collateral metacarpophalangeal ligaments
jnt:foot;foot joints;s Navicular bone,Cuboid bone,*cuneiform bone,Talus
jnt:glenohumeral;shoulder joint;s Glenoid labrum,*glenohumeral ligament,Coracohumeral ligament
jnt:shoulder;shoulder joint;s Glenoid labrum,*glenohumeral ligament,Coracohumeral ligament
jnt:hip;hip joint;s Acetabular labrum,Zona orbicularis,*iliofemoral ligament,Pubofemoral ligament
jnt:hip_prosthesis;new hip joint;s Acetabular labrum,Zona orbicularis,*iliofemoral ligament
jnt:interchondral;joints between the rib cartilages;s Costal cartilage of *
jnt:knee;knee joint;s Medial meniscus,Lateral meniscus,Patella,*collateral ligament
jnt:tibiofemoral;knee joint;s Medial meniscus,Lateral meniscus,*tibial collateral ligament,Fibular collateral ligament
jnt:tibiofemoral_lateral;outer half of the knee joint;s Lateral meniscus
jnt:tibiofemoral_medial;inner half of the knee joint;s Medial meniscus
jnt:tibiofibular_proximal;small joint below the outer knee;s Anterior ligament of fibular head,Posterior ligament of fibular head
jnt:kneecap;joint behind the kneecap;s Patella
jnt:patellofemoral;joint behind the kneecap;s Patella
jnt:knuckle;knuckles;s Collateral metacarpophalangeal ligaments
jnt:knuckles;knuckles;s Collateral metacarpophalangeal ligaments
jnt:lumbar;low back joints;s Vertebra L*
jnt:lumbar_facet;small joints of the low back;s Vertebra L3,Vertebra L4,Vertebra L5
jnt:lumbar_foramen;openings for the low back nerves;s Vertebra L4,Vertebra L5
jnt:lumbar_foramen_l3l4;opening for the nerve between L3 and L4;s Vertebra L3,Vertebra L4
jnt:lumbar_foramen_l4l5;opening for the nerve between L4 and L5;s Vertebra L4,Vertebra L5
jnt:manubriosternal;joint in the breastbone;s *sternum
jnt:midfoot;midfoot joints;s Navicular bone,Cuboid bone,*cuneiform bone
jnt:mtp;joints at the base of the toes;s Plantar metatarsophalangeal ligaments,Collateral metatarsophalangeal ligaments
jnt:mtp2;joint at the base of the second toe;s Second metatarsal bone,Proximal phalanx of second finger of foot
jnt:mtp3;joint at the base of the third toe;s Third metatarsal bone,Proximal phalanx of third finger of foot
jnt:mtp5;joint at the base of the little toe;s Fifth metatarsal bone,Proximal phalanx of fifth finger of foot
jnt:naviculocuneiform;inner midfoot joint;s Navicular bone,*cuneonavicular ligaments
jnt:pip_toes;middle joints of the toes;s Middle phalanx of * finger of foot
jnt:pubic_symphysis;front joint of the pelvis;s Pubic symphysis,Interpubic disc
jnt:radioulnar_distal;turning joint at the wrist;s *radio-ulnar ligament,Articular disc of distal radio-ulnar joint
jnt:sacrococcygeal;joint of the tailbone;s Sacrococcygeal symphysis,Coccyx
jnt:sacroiliac;joint between spine and pelvis;s Posterior sacro-iliac ligament,Interosseous sacro-iliac ligament,Anterior sacro-iliac ligament
jnt:scapulothoracic;gliding place of the shoulder blade;s Scapula
jnt:sternoclavicular;joint of collarbone and breastbone;s *sternoclavicular ligament,Articular disc of sternoclavicular joint
jnt:stt;wrist joint below the thumb;s Scaphotrapeziotrapezoidal ligament,Scaphoid bone,Trapezium bone,Trapezoid bone
jnt:subtalar;joint below the ankle;s Talus,Calcaneus,*talocalcaneal ligament
jnt:talonavicular;inner midfoot joint;s Talonavicular ligament,Navicular bone
jnt:tarsometatarsal;joints across the middle of the foot;s *tarsometatarsal ligaments
jnt:temporomandibular;jaw joint;s Articular disc of temporomandibular joint,Lateral temporomandibular ligament,Mandible;s Articular disc of temporomandibular joint
jnt:tmj;jaw joint;s Articular disc of temporomandibular joint,Lateral temporomandibular ligament,Mandible;s Articular disc of temporomandibular joint
jnt:thoracic;upper back joints;s Vertebra T*
jnt:thoracic_facet;small joints of the upper back;s Vertebra T*
jnt:thoracic_foramen;openings for the upper back nerves;s Vertebra T*
jnt:thoracic_spine;upper back joints;s Vertebra T*
jnt:thumb_base;joint at the base of the thumb;s Trapezium bone,First metacarpal bone;s Trapezium bone
jnt:thumb_mcp;knuckle of the thumb;s Proximal phalanx of first finger of hand
jnt:toe;toe joints;s Collateral interphalangeal ligaments of foot,Plantar interphalangeal ligaments
jnt:wrist;wrist joint;s Scaphoid bone,Lunate bone,Triquetrum bone,Capitate bone
lig:a1_pulley;ring that holds a finger tendon;;s Collateral metacarpophalangeal ligaments
lig:finger_pulley;rings that hold the finger tendons;s Proximal phalanx of third finger of hand,Proximal phalanx of fourth finger of hand
lig:acl;front cross ligament in the knee;s Anterior cruciate ligament
lig:acl_graft;new front cross ligament;s Anterior cruciate ligament
lig:pcl;back cross ligament in the knee;s Posterior cruciate ligament
lig:acromioclavicular;band on top of the shoulder;s Acromioclavicular ligament
lig:coracoclavicular;bands that hold the collarbone down;s Conoid ligament,Trapezoid ligament
lig:coracohumeral;band at the front of the shoulder;s Coracohumeral ligament
lig:aitfl;band above the front of the ankle;s Anterior tibiofibular ligament
lig:syndesmosis;bands that hold the two lower leg bones together;s *tibiofibular ligament,Interosseous membrane of leg;s Anterior tibiofibular ligament
lig:alar;small bands at the top of the neck;s Axis (C2),Atlas (C1)
lig:transverse_atlas;small bands at the top of the neck;s Axis (C2),Atlas (C1)
lig:annular;ring around the forearm bone at the elbow;s Annular ligament of radius
lig:anterior_longitudinal;long band in front of the spine;s Anterior longitudinal ligament
lig:atfl;front band of the outer ankle;s Anterior talofibular ligament
lig:cfl;side band of the outer ankle;s Calcaneofibular ligament
lig:ptfl;back band of the outer ankle;s Posterior talofibular ligament
lig:deltoid;bands of the inner ankle;s Tibiocalcaneal ligament,Tibionavicular ligament,Posterior tibiotalar ligament
lig:capsules;joint capsules
lig:cubital_retinaculum;roof of the funny bone tunnel;;z elbowin
lig:deep_transverse_metatarsal;bands between the toes;s Deep transverse metatarsal ligament
lig:ecu_subsheath;sleeve of a tendon at the little finger side;m Ulnar head of extensor carpi ulnaris;z wristlittle
lig:elbow_capsule;elbow capsule;s Radial collateral ligament,Ulnar collateral ligament
lig:elbow_lateral_ulnar;outer elbow band;s Radial collateral ligament
lig:elbow_ulnar_collateral;inner elbow band;s Ulnar collateral ligament
lig:finger_collateral;side bands of a finger joint;s Collateral interphalangeal ligaments of hand
lig:volar_plate;plate in front of a finger joint;s Palmar interphalangeal ligaments
lig:first_extensor_sheath;tendon tunnel at the thumb side of the wrist;m Abductor pollicis longus,Extensor pollicis brevis;z wristthumb
lig:flavum;elastic bands inside the spine;s Ligamenta flava
lig:ligamentum_flavum;elastic bands inside the spine;s Ligamenta flava
lig:glenohumeral_capsule;shoulder capsule;s Glenoid labrum,*glenohumeral ligament,Coracohumeral ligament
lig:inferior_glenohumeral;lower shoulder bands;s Inferior glenohumeral ligament
lig:posterior_glenohumeral_capsule;back of the shoulder capsule;s Glenoid labrum;z deltoid-posterior
lig:labrum_posterior;back rim of the shoulder socket;s Glenoid labrum;z deltoid-posterior
lig:hip_labrum;rim of the hip socket;s Acetabular labrum
lig:iliofemoral;strong band at the front of the hip;s *iliofemoral ligament
lig:inguinal;groin band;m Inguinal ligament
lig:interosseous_talocalcaneal;band between ankle bone and heel bone;s *talocalcaneal ligament
lig:interspinous;bands between the bony points of the spine;s Interspinous ligaments
lig:posterior_ligament_complex;bands at the back of the spine;s Interspinous ligaments,Supraspinous ligament
lig:spinal_entheses;anchors of the bands on the spine;s Anterior longitudinal ligament,Supraspinous ligament
lig:joint_capsule_knee;knee capsule;s *popliteal ligament,*tibial collateral ligament
lig:lateral_patellar_retinaculum;outer band of the kneecap;m Lateral patellar retinaculum
lig:mpfl;inner band of the kneecap;m Medial patellar retinaculum
lig:lcl;outer knee band;s Fibular collateral ligament
lig:mcl;inner knee band;s *tibial collateral ligament
lig:popliteofibular;band at the outer back of the knee;s Popliteofibular ligament,Arcuate popliteal ligament
lig:meniscus_root_medial;anchor of the inner knee cushion;s Medial meniscus,Posterior meniscotibial ligament (Medial meniscus)
lig:lisfranc;band in the middle of the foot;s Dorsal tarsometatarsal ligaments,Plantar tarsometatarsal ligaments
lig:long_dorsal_sacroiliac;long band at the back of the pelvis;s Posterior sacro-iliac ligament
lig:posterior_sacroiliac;bands at the back of the pelvis;s Posterior sacro-iliac ligament
lig:sacroiliac;bands of the pelvis joint;s *sacro-iliac ligament
lig:sacrococcygeal;band at the tailbone;s Sacrococcygeal symphysis,Intercornual ligament
lig:pubic;bands at the front of the pelvis;s Pubic symphysis
lig:midcarpal;bands in the middle of the wrist;s Dorsal intercarpal ligaments,Triquetrocapitate ligament,Triquetrohamate ligament
lig:scapholunate;band between two wrist bones;s Scaphoid bone,Lunate bone
lig:wrist;wrist bands;s Dorsal radiocarpal ligament,Dorsal intercarpal ligaments,Radioscaphocapitate ligament
lig:wrist_dorsal;bands on the back of the wrist;s Dorsal radiocarpal ligament,Dorsal intercarpal ligaments
lig:wrist_dorsal_capsule;back of the wrist capsule;s Dorsal radiocarpal ligament,Dorsal intercarpal ligaments
lig:radioulnar_distal;bands of the turning joint at the wrist;s *radio-ulnar ligament
lig:plantar_plate2;plate under the second toe joint;s Plantar metatarsophalangeal ligaments
lig:plantar_plate_hallux;plate under the big toe joint;s Sesamoid bones of foot;z bigtoe
lig:spring;band that carries the arch;s Plantar calcaneonavicular ligament
lig:sternoclavicular;bands of collarbone and breastbone;s *sternoclavicular ligament
lig:superior_peroneal_retinaculum;strap behind the outer ankle;m Superior fibular retinaculum
lig:thumb_capsule;capsule at the base of the thumb;s Trapezium bone,First metacarpal bone;s Trapezium bone
lig:thumb_ucl;inner band of the thumb knuckle;;s Proximal phalanx of first finger of hand
lig:transverse_scapular;small band at the top of the shoulder blade;s Superior transverse scapular ligament
ten:achilles;Achilles tendon;m Calcaneal tendon
ten:biceps_distal;biceps tendon at the elbow;m Long head of biceps brachii,Short head of biceps brachii;z elbowfront
ten:brachialis;elbow bender tendon;m Brachialis muscle;z elbowfront
ten:common_extensor;tendon at the outer elbow;m Extensor carpi radialis brevis,Extensor digitorum;z elbowout
ten:extensor_carpi_radialis_brevis;wrist lifter tendon at the outer elbow;m Extensor carpi radialis brevis;z elbowout
ten:common_flexor;tendon at the inner elbow;m Flexor carpi radialis,Superficial head of pronator teres,Palmaris longus muscle;z elbowin
ten:hamstring;hamstring tendon at the sit bone;m Semitendinosus muscle,Long head of biceps femoris,Semimembranosus muscle;z sitbone
ten:iliopsoas;hip lifter tendon;m Iliacus muscle,Psoas major;z hipfront
ten:long_head_of_biceps_brachii;biceps tendon at the shoulder;m Long head of biceps brachii;z deltoid-anterior
ten:patellar;tendon below the kneecap;s Patella;z kneebelow
ten:quadriceps;tendon above the kneecap;m Rectus femoris muscle,Vastus medialis muscle,Vastus lateralis muscle;z kneecap
ten:triceps;triceps tendon at the elbow;m Medial head of triceps brachii,Long head of triceps brachii,Lateral head of triceps brachii;z elbowtip
ten:supraspinatus;top rotator cuff tendon;m Supraspinatus muscle;z deltoid-lateral
ten:infraspinatus;back rotator cuff tendon;m Infraspinatus muscle
ten:subscapularis;front rotator cuff tendon;m Subscapularis muscle
ten:teres_minor;small back rotator cuff tendon;m Teres minor muscle
ten:gluteus_medius;tendon at the side of the hip;m Gluteus medius muscle
ten:gluteus_minimus;deep tendon at the side of the hip;m Gluteus minimus muscle
ten:adductor_longus;inner thigh tendon at the groin;m Adductor longus;z groin
ten:tibialis_posterior;tendon behind the inner ankle;m Tibialis posterior muscle;z anklein
ten:tibialis_anterior;tendon in front of the ankle;m Tibialis anterior muscle
ten:fibularis_longus;tendon behind the outer ankle;m Fibularis longus muscle
ten:fibularis_brevis;tendon behind the outer ankle;m Fibularis brevis muscle
ten:rectus_femoris;front thigh tendon at the hip;m Rectus femoris muscle;z hipfront
ten:flexor_hallucis_longus;big toe tendon behind the ankle;m Flexor hallucis longus
ten:flexor_digitorum_profundus;deep finger bending tendons;m Flexor digitorum profundus
ten:extensor_digitorum;finger lifting tendons;m Extensor digitorum
ten:abductor_pollicis_longus;thumb tendon at the wrist;m Abductor pollicis longus;z wristthumb
ten:extensor_pollicis_brevis;thumb tendon at the wrist;m Extensor pollicis brevis;z wristthumb
ten:sternocostal_head_of_pectoralis_major;chest muscle tendon near the armpit;m Sternocostal head of pectoralis major muscle
org:airway;airways;o Trachea,Main airways
org:airways;airways;o Trachea,Main airways,Small airways
org:appendix;appendix;o Vermiform appendix
org:balance_nerve;balance nerve;n Vestibular nerve,Vestibulocochlear nerve (VIII)
org:bladder;bladder;o Urinary bladder
org:bowel;bowel;o Jejunum,*colon
org:gut;gut;o Jejunum,*colon,Stomach
org:colon;large bowel;o *colon
org:brain;brain;n Brain,Cerebellum,Brainstem
org:cervical_lymph_node;glands of the neck;;z neck:front
org:lymph_node;lymph glands
org:lymph_node_inguinal;glands in the groin;;z groin
org:ear;ear;;s Articular disc of temporomandibular joint
org:inner_ear;balance organ in the inner ear;n Vestibulocochlear nerve (VIII),Cochlear nerve,Vestibular nerve
org:hearing;hearing;n Cochlear nerve
org:eye;eye;n Optic nerve (II)
org:sight;sight;n Optic nerve (II)
org:fallopian_tube;tube from the ovary;;z lowbelly
org:ovary;ovary;;z lowbelly
org:uterus;womb;;z lowbelly
org:placenta;placenta;;z lowbelly
org:prostate;prostate;;z lowbelly
org:testis;testicle;;z pelvicfloor
org:vulva;vulva;;z pelvicfloor
org:pelvic_floor;pelvic floor;m Pubococcygeus muscle,Iliococcygeus muscle
org:fingertip;fingertips;s Distal phalanx of * finger of hand
org:fine_hand_use;fine use of the hand;m Opponens pollicis muscle,Lumbrical muscles of hand
org:gallbladder;gallbladder;o Gallbladder
org:heart;heart;o Heart
org:infrapatellar_fat_pad;fat pad below the kneecap;s Infrapatellar fat pad
org:joint_capsule_knee;knee capsule;s *popliteal ligament,*tibial collateral ligament
org:synovium_knee;lining of the knee joint;s Medial meniscus,Lateral meniscus,Infrapatellar fat pad;z kneecap
org:plica_medial;fold in the knee lining;;z kneein
org:kidney;kidneys;o Kidney
org:liver;liver;o Liver
org:lung;lungs;o Left lung,Right lung
org:meninges;lining of the brain and spinal cord;n Brain,Spinal cord
org:nail;nail;;z toes
org:navel;navel;;z navel
org:oesophagus;food pipe;o Oesophagus
org:pancreas;pancreas;o Pancreas
org:parathyroid;small glands in the throat;o Thyroid gland
org:thyroid;thyroid gland;o Thyroid gland
org:pericardium;sac around the heart;o Heart
org:peritoneum;lining of the belly;;z abs
org:pleura;lining of the lungs;o Left lung,Right lung
org:salivary_gland;spit glands;o Parotid gland
org:sinus;spaces in the face bones;o Mucosa of nasal cavity
org:skin;skin
org:spleen;spleen;o Spleen
org:stomach;stomach;o Stomach
org:tear_gland;tear glands;;z forehead
org:tendon_sheath;sleeves around the tendons
org:throat;throat;o Laryngopharynx,Oropharynx
org:tooth;teeth;s Teeth
org:trachea;windpipe;o Trachea
org:ureter;tube from the kidney;o Ureters
ves:anterior_tibial;artery of the shin;a Anterior tibial artery
ves:aorta;main artery;a *aorta,Aortic arch
ves:blood_pressure;blood pressure;a *aorta,Aortic arch
ves:brachial;artery of the upper arm;a Brachial artery
ves:brachiocephalic;big vein in the chest;v *brachiocephalic vein
ves:brain;blood vessels of the brain;a Internal carotid artery,Basilar artery
ves:brain_arteries;arteries of the brain;a Internal carotid artery,Basilar artery
ves:cerebral;arteries of the brain;a Internal carotid artery,Basilar artery
ves:head;blood vessels of the head;a External carotid artery,Internal carotid artery
ves:brain_veins;veins of the brain;v Internal jugular vein
ves:coronary;arteries of the heart;a *coronary artery,Anterior interventricular artery,Circumflex artery of heart
ves:deep_calf_veins;deep calf veins;v Posterior tibial veins,Fibular veins,Popliteal vein
ves:digital_arteries;finger arteries;a *palmar digital arteries
ves:finger_arteries;finger arteries;a *palmar digital arteries
ves:fingertip;small vessels of the fingertip;a *palmar digital arteries
ves:femoral;artery of the thigh;a Femoral artery
ves:femoral_artery;artery of the thigh;a Femoral artery
ves:femoral_vein;vein of the thigh;v Femoral vein
ves:great_saphenous;long skin vein of the leg;v Great saphenous vein
ves:small_saphenous;skin vein of the calf;v Small saphenous vein
ves:iliac;arteries of the pelvis;a *iliac artery
ves:internal_carotid;neck artery to the brain;a Internal carotid artery,Left common carotid artery
ves:vertebral;neck artery at the back;a Vertebral artery
ves:lymph;lymph vessels
ves:ovarian;vessels of the ovary;;z lowbelly
ves:testicular;vessels of the testicle;;z pelvicfloor
ves:pedal;artery of the foot;a Dorsalis pedis artery
ves:popliteal;artery behind the knee;a Popliteal artery
ves:popliteal_artery;artery behind the knee;a Popliteal artery
ves:posterior_circumflex_humeral;artery at the back of the shoulder;a Posterior circumflex humeral artery
ves:pulmonary;vessels of the lungs;v *pulmonary artery,Pulmonary trunk
ves:radial;artery at the wrist;a Radial artery
ves:subclavian_artery;artery under the collarbone;a *subclavian artery
ves:subclavian_vein;vein under the collarbone;v *subclavian vein
ves:temporal_artery;artery at the temple;a Superficial temporal artery
ves:tibial;arteries of the lower leg;a Posterior tibial artery,Anterior tibial artery
ves:vasa_nervorum;tiny vessels that feed the nerves;n Sciatic nerve
car:capitellum;gristle at the outer elbow;;z elbowout
car:costal_cartilage;gristle between ribs and breastbone;s Costal cartilage of *
car:elbow;gristle of the elbow;s Annular ligament of radius,Radial collateral ligament,Ulnar collateral ligament
car:femur_medial_condyle;gristle of the inner knee;s Medial meniscus
car:femur_trochlea;groove for the kneecap;s Patella
car:finger;gristle of a finger joint;s Middle phalanx of * finger of hand
car:glenohumeral;gristle of the shoulder joint;s Glenoid labrum
car:glenoid_labrum;rim of the shoulder socket;s Glenoid labrum
car:hip;gristle of the hip joint;s Acetabular labrum,Ligament of head of femur
car:labrum_hip;rim of the hip socket;s Acetabular labrum
car:jaw_disc;disc in the jaw joint;s Articular disc of temporomandibular joint
car:knee;gristle of the knee;s Medial meniscus,Lateral meniscus,Patella
car:meniscus_lateral;outer knee cushion;s Lateral meniscus
car:meniscus_medial;inner knee cushion;s Medial meniscus
car:metatarsal1_head;gristle of the big toe joint;s First metatarsal bone;z bigtoe
car:patella;gristle behind the kneecap;s Patella
car:radial_head;gristle of the outer elbow;s Annular ligament of radius
car:talus;gristle of the ankle;s Talus
car:tfcc;cushion at the little finger side of the wrist;s Articular disc of distal radio-ulnar joint,Ulnotriquetral ligament,Ulnolunate ligament
car:thumb_base;gristle at the base of the thumb;s Trapezium bone
car:tibia;gristle on top of the shin bone;s Medial meniscus,Lateral meniscus
car:tibia_lateral;gristle of the outer knee;s Lateral meniscus
car:tibia_medial;gristle of the inner knee;s Medial meniscus
car:wrist;gristle of the wrist;s Scaphoid bone,Lunate bone
fas:abdominal_wall;belly wall;m Linea alba,Rectus abdominis muscle
fas:linea_alba;middle seam of the belly;m Linea alba
fas:crural;sleeve of the lower leg;m Tibialis anterior muscle,Fibularis longus muscle
fas:deep;sleeve around the muscles
fas:deep_crural;deep sleeve of the calf;m Tibialis posterior muscle,Flexor digitorum longus
fas:femoral_canal;gap below the groin band;m Inguinal ligament;z groin
fas:inguinal_canal;tunnel in the groin;m Inguinal ligament
fas:forearm;sleeve of the forearm;m Flexor digitorum profundus,Extensor digitorum
fas:forefoot_pad;fat pad of the ball of the foot;;z ballfoot
fas:gastrocnemius_aponeurosis;flat tendon of the calf;m Medial head of gastrocnemius,Calcaneal tendon
fas:heel_fat_pad;fat pad of the heel;s Calcaneus;z heel
fas:iliotibial_band;band along the outer thigh;m Iliotibial tract
fas:lata;sleeve of the thigh;m Iliotibial tract,Tensor fasciae latae
fas:natal_cleft;fold between the buttocks;;z tailbone
fas:palmar;firm sheet in the palm;m Palmaris longus muscle;z palm
fas:paratenon;sleeve of the Achilles tendon;m Calcaneal tendon
fas:pelvic;sheet of the pelvic floor;m Pubococcygeus muscle
fas:plantar;firm sheet under the foot;m Plantar aponeurosis
fas:plantar_arch;firm sheet under the foot;m Plantar aponeurosis
fas:plantar_lateral;outer part of the sheet under the foot;m Plantar aponeurosis
fas:prepatellar;layer in front of the kneecap;;z kneecap
fas:subcutaneous;fat layer under the skin
fas:synovium;joint lining
fas:tendon_sheath;sleeves around the tendons
fas:thoracolumbar;firm sheet of the low back;;z lower-back
bur:bicipitoradial;cushion at the front of the elbow;;z elbowfront
bur:gastrocnemius_semimembranosus;cushion at the back of the knee;;z kneeback
bur:semimembranosus_gastrocnemius;cushion at the back of the knee;;z kneeback
bur:iliopsoas;cushion at the front of the hip;;z hipfront
bur:infrapatellar_deep;deep cushion below the kneecap;;z kneebelow
bur:infrapatellar_superficial;cushion below the kneecap;;z kneebelow
bur:interspinous;cushions between the bony points of the spine;s Interspinous ligaments
bur:ischial;cushion on the sit bone;;z sitbone
bur:ischiogluteal;cushion on the sit bone;;z sitbone
bur:mtp5;cushion at the little toe;;s Proximal phalanx of fifth finger of foot
bur:olecranon;cushion on the tip of the elbow;;z elbowtip
bur:pes_anserine;cushion at the inner side below the knee;;z kneein
bur:prepatellar;cushion in front of the kneecap;;z kneecap
bur:retrocalcaneal;cushion between heel and Achilles tendon;m Calcaneal tendon;z heel
bur:subcutaneous_calcaneal;cushion at the back of the heel;;z heel
bur:scapulothoracic;cushion under the shoulder blade;s Scapula
bur:subacromial;cushion under the roof of the shoulder;s Coraco-acromial ligament;z deltoid-lateral
bur:subdeltoid;cushion under the shoulder muscle;;z deltoid-lateral
bur:trochanteric;cushion at the side of the hip;;z gluteal-medius
dsc:lumbar;discs of the low back;s Intervertebral disc L*,Intervertebral disc T12-L1
dsc:thoracic;discs of the upper back;s Intervertebral disc T*
sys:balance;balance;n Cerebellum,Vestibular nerve
sys:nervous;nerve system;n Brain,Brainstem,Spinal cord
sys:peripheral_nerves;nerves of arms and legs;n Median nerve,Ulnar nerve,Radial nerve,Sciatic nerve,Tibial nerve,Common fibular nerve,Femoral nerve
sys:autonomic;automatic nerves;n Sympathetic trunk,Vagus nerve (X)
sys:spinal_fluid;fluid around the brain and spinal cord;n Brain,Spinal cord
sys:pain;pain system;n Brain,Spinal cord
sys:central_pain;pain system;n Brain,Spinal cord
sys:heart;heart;o Heart
sys:heart_vessels;heart and blood vessels;o Heart
sys:heart_lungs;heart and lungs;o Heart,Left lung,Right lung
sys:heart_rhythm;heart rhythm;o Heart
sys:marrow;bone marrow;s Femur,Hip bone,Vertebra L*
sys:immune;immune system
sys:blood;blood
sys:cancer;cancer
sys:energy;energy
sys:fluid;water and salt in the body
sys:growth;growth
sys:heat;body heat
sys:hormones;hormones
sys:hormone;hormones
sys:lymph;lymph vessels
sys:medicine;effects of medicine
sys:metabolic;body chemistry
sys:metabolism;body chemistry
sys:mood;mood
sys:nerve_excitability;jumpy nerves
sys:skin;skin
sys:sleep;sleep
sys:stress;stress
sys:uric_acid;uric acid in the blood
sys:voice;voice
sys:recovery;recovery
sys:fitness;fitness
sys:bone;bone strength
sys:bone_strength;bone strength
sys:activity;daily activity
sys:sight;sight
sys:hand_use;use of the hand
sys:hand_skill;skill of the hand
sys:whole_body;the whole body
ten:extensor_carpi_radialis_longus;wrist lifter tendon;m Extensor carpi radialis longus
ten:extensor_digitorum_longus;toe lifting tendons;m Extensor digitorum longus
ten:extensor_hallucis_longus;big toe lifting tendon;m Extensor hallucis longus
ten:extensor_indicis;index finger lifting tendon;m Extensor indicis
ten:extensor_pollicis_longus;thumb lifting tendon;m Extensor pollicis longus
ten:flexor_carpi_radialis;wrist bending tendon, thumb side;m Flexor carpi radialis
ten:flexor_digitorum_longus;toe bending tendon;m Flexor digitorum longus
ten:flexor_pollicis_longus;thumb bending tendon;m Flexor pollicis longus
ten:gracilis;inner thigh tendon at the knee;m Gracilis muscle;z kneein
ten:sartorius;strap tendon at the inner knee;m Sartorius muscle;z kneein
ten:semitendinosus;inner hamstring tendon;m Semitendinosus muscle
ten:semimembranosus;inner hamstring tendon at the knee;m Semimembranosus muscle
ten:long_head_of_biceps_femoris;outer hamstring tendon;m Long head of biceps femoris
ten:short_head_of_biceps_femoris;outer hamstring tendon at the knee;m Short head of biceps femoris
ten:humeral_head_of_flexor_carpi_ulnaris;wrist bending tendon, little finger side;m Humeral head of flexor carpi ulnaris
ten:ulnar_head_of_flexor_carpi_ulnaris;wrist bending tendon, little finger side;m Ulnar head of flexor carpi ulnaris
ten:humero_ulnar_head_of_flexor_digitorum_superficialis;finger bending tendons;m Humero-ulnar head of flexor digitorum superficialis
ten:latissimus_dorsi;tendon of the big back muscle near the armpit;m Latissimus dorsi muscle
ten:longus_colli;deep tendon at the front of the neck;m Longus colli muscle
ten:popliteus;tendon at the outer back of the knee;m Popliteus muscle
ten:ulnar_head_of_extensor_carpi_ulnaris;wrist tendon, little finger side;m Ulnar head of extensor carpi ulnaris;z wristlittle
mus:dorsal_interossei_hand;;m Dorsal interossei muscles of hand
mus:dorsal_interossei_foot;;m Dorsal interossei muscles of foot
mus:palmar_interossei;;m Palmar interossei muscles
mus:lumbrical_hand;;m Lumbrical muscles of hand
mus:lumbrical_foot;;m Lumbrical muscles of foot
mus:levatores_longi_costarum;rib lifting muscles;m Iliocostalis thoracis muscle
mus:external_intercostal;;m External intercostal muscles
mus:internal_intercostal;;m Internal intercostal muscles
mus:abductor_digiti_minimi_foot;;m Abductor digiti minimi of foot
mus:abductor_digiti_minimi_hand;;m Abductor digiti minimi of hand`.trim().split('\n')) { const [k, n, p, at] = l.split(';'); T[k] = { n: n || '', L: p ? LAY(p[0]) : '', p: p ? p.slice(2).split(',') : [], at: at ? [at[0] === 'z' ? 'z' : LAY(at[0]), at.slice(2)] : null }; }
function LAY(c) { return { m: 'muscles', s: 'skeleton', n: 'nerves', o: 'organs', a: 'arteries', v: 'veins' }[c]; }
// Places of the list that the 3D body has no point for: the piece that lies there.
const SPOT = { 'back-teres-major': 'm Teres major muscle', elbow: 'z elbowout', jaw: 's Articular disc of temporomandibular joint', temple: 'm Temporalis muscle', forehead: 'm Frontalis muscle', skullbase: 'm Obliquus inferior capitis muscle', throat: 's Thyroid cartilage', acjoint: 's Acromioclavicular ligament', armpit: 'n Posterior cord of brachial plexus', wristthumb: 's Scaphoid bone', wristlittle: 's Triquetrum bone', palm: 's Third metacarpal bone', knuckles: 's Collateral metacarpophalangeal ligaments', spinemid: 's Vertebra T6', spinelow: 's Vertebra L4', flank: 'o Kidney', navel: 'm Rectus abdominis muscle', lowbelly: 'o Urinary bladder', pubic: 's Pubic symphysis', pelvicfloor: 'm Pubococcygeus muscle', sitbone: 'm Quadratus femoris muscle', shininner: 'm Flexor digitorum longus', shinouter: 'm Fibularis longus muscle', ankleout: 's Anterior talofibular ligament', anklein: 's Tibiocalcaneal ligament', anklefront: 's Anterior tibiofibular ligament', arch: 's Plantar calcaneonavicular ligament', ballfoot: 's Plantar metatarsophalangeal ligaments', bigtoe: 's Proximal phalanx of first finger of foot' };
for (const k in SPOT) SPOT[k] = [SPOT[k][0] === 'z' ? 'z' : LAY(SPOT[k][0]), SPOT[k].slice(2)];
let MUS = null; const slug = s => s.toLowerCase().replace(/\bmuscle\b/, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''), low = s => s ? s[0].toLowerCase() + s.slice(1) : s;
function get(id) {
  if (T[id]?.n) return T[id]; const [a, b] = id.split(':'); let m;
  if (a === 'dsc' && (m = /^([ctl])(\d+)([ctls])(\d+)$/.exec(b))) { const x = (m[1] + m[2]).toUpperCase(), y = (m[3] + m[4]).toUpperCase(); return T[id] = { n: `disc between ${x} and ${y}`, L: 'skeleton', p: [`Intervertebral disc ${x}-${y}`], at: null }; }
  if (a === 'mus') { const P = root.PARTS?.parts || {}; MUS ||= Object.fromEntries(Object.keys(P).map(n => [slug(n), n])); const n = T[id]?.p[0] || MUS[b]; if (n) return T[id] = { n: P[n] ? low(P[n].n) : T[id]?.n || b.replace(/_/g, ' '), L: 'muscles', p: [n], at: null }; }
  return { n: (b || a).replace(/_/g, ' '), L: '', p: [], at: null, un: 1 };
}
root.BIGPARTS = { get, name: id => get(id).n, SPOT, T };
})(typeof window !== 'undefined' ? window : globalThis);
