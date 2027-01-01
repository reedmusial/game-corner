/*
  Every part of the heart and every blood vessel in the game. Names, groups and notes are from Heart Atlas by SampleSize_1
  (MIT, see CREDITS.md), with American spelling. The lines under the heart's names and what they say were written for this site.

    HEART.sets     what can be studied: the regions, and the parts of each. `from`, `apart`, `near` and `fit` say how the camera
                   shows one, as explained in js/atlas/app.js
    HEART.things   what each name says: `hint` is the line under it, `also` other proper names, `about` a sentence or two,
                   and `notes` the longer details, as [label, text]
    HEART.groups   the 131 names an anatomy course teaches: { part, units }, and `from` if it's best seen from a different side than its
                   first unit. The 81 with `main` are the Main list
    HEART.units    the 250 separate parts, vessels and branches: { color, layer, pieces }, and `from`, the side it's best seen
                   from (the front if left out). Layer 1 is the veins, 2 the arteries and the heart's walls, 3 the valves
                   and small muscles inside. `pieces` are the ids in the 3D model. _l and _r are the body's own left and right
    HEART.easy     the pieces with a fatter shape around them in the model, called pk_ and the id, to make them easier to click
    HEART.around   the bones, teeth and brain, which are only there to show where things are: { id: the parts it's near }
*/
window.HEART = {
  sets: [
    { id: "heart", name: "Heart", near: 0.1, apart: false, fit: ["chambers"], tip: "Blood comes in through an atrium, drops into a ventricle, and gets pumped out through an artery. The right side sends it to the lungs, and the left side sends it everywhere else.", parts: [
      { id: "chambers", name: "Chambers", tip: "The two atria on top take blood in. The two ventricles below pump it out." },
      { id: "valves", name: "Valves", tip: "Valves only open one way, so blood can’t go backward. Choose the Valves layer to see them on their own." },
      { id: "coronary", name: "Coronary vessels", tip: "These feed the heart muscle itself. Coronary means “crown,” because they circle the heart." },
      { id: "great", name: "Great vessels", tip: "The big vessels joined to the heart. Red ones carry blood that’s rich in oxygen, and blue ones carry blood that’s low in it." }
    ] },
    { id: "head", name: "Head & neck", from: "corner", near: 0.1, tip: "The carotid and vertebral arteries bring blood up, and the jugular veins take it back down.", parts: [
      { id: "neck", name: "Neck", from: "front", tip: "The carotid artery and the internal jugular vein run side by side up the neck." },
      { id: "face", name: "Face & scalp", from: "side", tip: "Most of the face is fed by branches of the external carotid artery." },
      { id: "brain", name: "Brain", from: "side", near: 0.05, tip: "Four arteries feed the brain: two internal carotids and two vertebrals. They meet in a ring underneath it, the circle of Willis." }
    ] },
    { id: "torso", name: "Torso", tip: "The aorta runs down just left of the middle, and the inferior vena cava runs up beside it on the right.", parts: [
      { id: "chest", name: "Chest", tip: "Three arteries leave the top of the aorta: the brachiocephalic trunk, the left common carotid and the left subclavian." },
      { id: "abdomen", name: "Abdomen", tip: "Three single arteries feed the gut: the celiac trunk, then the superior and inferior mesenteric arteries." },
      { id: "pelvis", name: "Pelvis", tip: "The aorta splits in two near the level of your navel, one common iliac artery for each side." }
    ] },
    { id: "arm", name: "Arms", apart: true, tip: "One long artery changes its name on the way down: subclavian, then axillary, then brachial.", parts: [
      { id: "shoulder", name: "Shoulder & arm", tip: "The axillary artery becomes the brachial artery as it leaves the armpit." },
      { id: "forearm", name: "Forearm & hand", tip: "The radial artery is on the thumb side, and the ulnar artery is on the little finger side." }
    ] },
    { id: "leg", name: "Legs", apart: true, tip: "One long artery changes its name on the way down: femoral, then popliteal behind the knee, then tibial.", parts: [
      { id: "thigh", name: "Hip & thigh", tip: "The femoral pulse is in the crease of the groin, with the vein just on its inner side." },
      { id: "lowerleg", name: "Lower leg & foot", tip: "The great saphenous vein starts in front of the inner ankle, and the small one behind the outer ankle." }
    ] },
    { id: "all", name: "Whole body", tip: "Arteries carry blood away from the heart, and veins bring it back." }
  ],

  things: {
    ra: { name: "Right atrium", hint: "Takes in oxygen-poor blood from the body", about: "The upper right chamber. Blood that has given up its oxygen comes back here from the whole body. Its wall also holds the heart’s natural pacemaker.", also: ["RA"], notes: [
      ["Blood in", "Oxygen-poor blood from the whole body, by the superior and inferior venae cavae, and from the heart muscle itself, by the coronary sinus."],
      ["Blood out", "Through the tricuspid valve into the right ventricle. Its wall holds the sinoatrial node, the heart’s pacemaker."],
      ["When it goes wrong", "Atrial fibrillation: the atria quiver instead of contracting; clots can form in the left atrial appendage and cause strokes."],
      ["Word by word", "Atrium: entrance hall."]
    ] },
    rv: { name: "Right ventricle", hint: "Pumps blood to the lungs", about: "The lower right chamber. It only has to push blood as far as the lungs, so its wall is much thinner than the left ventricle’s.", also: ["RV"], notes: [
      ["Blood in", "Oxygen-poor blood from the right atrium, through the tricuspid valve."],
      ["Blood out", "Through the pulmonary valve into the pulmonary trunk and on to the lungs. Its wall is thinner than the left ventricle’s: the lungs are a low-pressure circuit."],
      ["When it goes wrong", "Fails under high pressure in the lung arteries (pulmonary hypertension; cor pulmonale when lung disease causes it) or after a large clot in the lungs: the neck veins bulge and the legs swell."],
      ["Word by word", "Ventricle: chamber."]
    ] },
    la: { name: "Left atrium", hint: "Takes in oxygen-rich blood from the lungs", about: "The upper left chamber, which forms most of the back of the heart.", also: ["LA"], notes: [
      ["Blood in", "Oxygen-rich blood from the lungs, by the four pulmonary veins. It forms most of the back of the heart."],
      ["Blood out", "Through the mitral valve into the left ventricle."],
      ["When it goes wrong", "Enlarges when the mitral valve leaks or narrows; its appendage is where clots form in atrial fibrillation."],
      ["Word by word", "Atrium: entrance hall."]
    ] },
    lv: { name: "Left ventricle", hint: "Pumps blood to the whole body", about: "The lower left chamber, with the thickest wall. Its tip is where you can feel your heartbeat on your chest.", also: ["LV"], notes: [
      ["Blood in", "Oxygen-rich blood from the left atrium, through the mitral valve."],
      ["Blood out", "Through the aortic valve into the aorta and around the whole body. Its wall is about three times as thick as the right ventricle’s, and it forms the heart’s apex, where the beat is felt."],
      ["When it goes wrong", "Heart attacks mostly damage its wall. Most heart failure is failure of the left ventricle: it pumps weakly (low ejection fraction) or fills poorly."],
      ["Word by word", "Ventricle: chamber."]
    ] },
    papillary: { name: "Papillary muscles", hint: "Hold the valve flaps shut", about: "Small muscles inside the ventricles. Thin cords tie them to the valve flaps, so the flaps can’t flip backward when the heart squeezes.", notes: [
      ["Where it is", "Finger-like muscles rising from the ventricle walls, joined to the valve leaflets by thin cords, the chordae tendineae."],
      ["What it does", "They tighten as the ventricle contracts, so the leaflets do not swing back into the atrium."],
      ["When it goes wrong", "One can rupture in the days after a heart attack: the valve suddenly leaks and the heart fails within hours."],
      ["Word by word", "Papillary: nipple-shaped."]
    ] },
    aortic_valve: { name: "Aortic valve", hint: "From the left ventricle to the aorta", about: "Three flaps that let blood out to the body, then snap shut so it can’t fall back. That snap is part of the second heart sound, the “dub.”", notes: [
      ["Between", "The left ventricle and the ascending aorta."],
      ["How it works", "Three half-moon leaflets (left coronary, right coronary and non-coronary) that fill and snap shut when the ventricle relaxes: the second heart sound. The coronary arteries open just above two of them."],
      ["When it goes wrong", "Narrows with age (aortic stenosis): a harsh murmur, chest pain, breathlessness, fainting; replaced by surgery or through a catheter (TAVI)."],
      ["Word by word", "Aortic: of the aorta."]
    ] },
    pulmonary_valve: { name: "Pulmonary valve", hint: "From the right ventricle to the pulmonary trunk", about: "Three flaps that let blood out toward the lungs and stop it from falling back. It closes just after the aortic valve.", notes: [
      ["Between", "The right ventricle and the pulmonary trunk."],
      ["How it works", "Three half-moon leaflets (anterior, left and right). It closes a little after the aortic valve, and later still on breathing in, so the second heart sound splits in two."],
      ["When it goes wrong", "Narrow from birth in some children (pulmonary stenosis), alone or as part of tetralogy of Fallot; often stretched open with a balloon."],
      ["Word by word", "Pulmonary: lung."]
    ] },
    tricuspid: { name: "Tricuspid valve", hint: "Between the right atrium and right ventricle", about: "Named for its three flaps. It shuts when the ventricle squeezes, which is part of the first heart sound, the “lub.” The front flap isn’t in this model.", also: ["Right atrioventricular valve"], notes: [
      ["Between", "The right atrium and the right ventricle."],
      ["How it works", "Three leaflets (anterior, septal and inferior; the anterior one is not in this model), held by cords from the papillary muscles. Shuts as the ventricle contracts: part of the first heart sound."],
      ["When it goes wrong", "Leaks when the right ventricle stretches (as in pulmonary hypertension), and when infection settles on the valve (endocarditis) in people who inject drugs."],
      ["Word by word", "Tricuspid: three-pointed."]
    ] },
    mitral: { name: "Mitral valve", hint: "Between the left atrium and left ventricle", about: "The only valve with two flaps instead of three, named after a bishop’s hat. It shuts with the first heart sound, the “lub.” Only its back flap is in this model.", also: ["Left atrioventricular valve", "Bicuspid valve"], notes: [
      ["Between", "The left atrium and the left ventricle."],
      ["How it works", "Two leaflets, a large anterior and a smaller posterior (only the posterior is in this model): the bicuspid valve, shaped like a bishop’s miter. Shuts with the first heart sound."],
      ["When it goes wrong", "Prolapse (a floppy leaflet) is common and usually harmless; rheumatic fever scars it narrow (mitral stenosis); leaks follow heart attacks and occur in enlarged hearts."],
      ["Word by word", "Mitral: miter-shaped (a bishop’s hat)."]
    ] },
    lca: { name: "Left coronary artery", hint: "Feeds the front and left side of the heart", about: "It starts at the base of the aorta and soon splits into two big branches, which feed most of the left ventricle.", also: ["LCA"], notes: [
      ["Path", "The aorta, from the left coronary sinus just above the aortic valve. A short left main stem that splits into the anterior interventricular (left anterior descending, LAD) and circumflex arteries."],
      ["Feeds", "The front and left side of the heart: most of the left ventricle, the front two-thirds of the septum, the left atrium and most of the bundle branches of the conducting system."],
      ["When it goes wrong", "A block in the left main stem is the most dangerous heart attack; disease here is often treated with bypass surgery."],
      ["Word by word", "Coronary: crown."]
    ] },
    rca: { name: "Right coronary artery", hint: "Feeds the right side and underside of the heart", about: "It runs around the right side in the groove between the atrium and ventricle. In most people it also feeds the heart’s natural pacemaker.", also: ["RCA"], notes: [
      ["Path", "The aorta, from the right coronary sinus; around the right side in the groove between atrium and ventricle, then down the back groove as the posterior interventricular artery in most people (right-dominant)."],
      ["Feeds", "The right atrium and ventricle and, in most people, the underside of the left ventricle, the back third of the septum, and the sinoatrial and atrioventricular nodes."],
      ["When it goes wrong", "A block causes an inferior heart attack, often with a slow heart rate and heart block, because the nodes lose their blood supply."],
      ["Word by word", "Coronary: crown."]
    ] },
    coronary_sinus: { name: "Coronary sinus", hint: "Collects used blood from the heart muscle", about: "A wide vein on the back of the heart. Most of the blood that fed the heart muscle drains through it into the right atrium.", notes: [
      ["Path", "The great cardiac vein, widening in the back groove between atrium and ventricle; opens into the right atrium beside the opening of the inferior vena cava."],
      ["Drains", "Most of the heart’s own venous blood: the great, middle and small cardiac veins and the inferior vein of the left ventricle."],
      ["When it goes wrong", "In resynchronization therapy for heart failure, a pacing lead is threaded through it into a cardiac vein to pace the left ventricle from outside."],
      ["Word by word", "Coronary: crown. Sinus: hollow space."]
    ] },
    cardiac_veins: { name: "Cardiac veins", hint: "Carry used blood away from the heart muscle", about: "They run along the surface of the heart beside the coronary arteries, and empty into the coronary sinus.", notes: [
      ["Path", "Veins on the heart’s surface, running with the coronary arteries, into the coronary sinus."],
      ["Drains", "The heart muscle itself."],
      ["When it goes wrong", "In heart surgery, cardioplegia (a solution that stops and protects the heart) can be run backward through the coronary sinus into these veins."],
      ["Word by word", "Cardiac: of the heart."]
    ] },
    asc_aorta: { name: "Ascending aorta", hint: "The first part of the aorta", about: "The body’s largest artery starts here, rising out of the left ventricle. Its first branches are the two coronary arteries.", notes: [
      ["Path", "The left ventricle, through the aortic valve; about 5 cm, inside the pericardium, up and to the right behind the pulmonary trunk."],
      ["Feeds", "Only the two coronary arteries, which leave from two of the three bulges (aortic sinuses) at its root."],
      ["When it goes wrong", "Widens into an aneurysm in Marfan syndrome and with a two-leaflet (bicuspid) aortic valve; a tear in its wall (dissection) is a surgical emergency, with sudden, tearing chest pain."],
      ["Word by word", "Ascending: rising."]
    ] },
    aortic_arch: { name: "Aortic arch", hint: "Curves over the top of the heart", about: "Three big branches leave from its top and carry blood to the head and arms. Then the aorta turns down toward the belly.", notes: [
      ["Path", "The ascending aorta, arching back and to the left over the left main bronchus and the left pulmonary artery, to the left of the trachea; becomes the thoracic aorta at T4."],
      ["Feeds", "Three branches from its top, in order: the brachiocephalic trunk, the left common carotid and the left subclavian. The ligamentum arteriosum (the remnant of the fetal ductus arteriosus) tethers its underside to the left pulmonary artery."],
      ["When it goes wrong", "Coarctation: a narrowing just past the left subclavian; high blood pressure in the arms, weak pulses in the legs. A sudden deceleration, as in a car crash, tears the aorta where the arch ends, beside the ligamentum arteriosum."],
      ["Word by word", "Aortic: of the aorta."]
    ] },
    pulmonary_trunk: { name: "Pulmonary trunk", hint: "Carries blood from the heart toward the lungs", about: "It rises out of the right ventricle, then splits in two, with one branch for each lung. It’s drawn blue because its blood is low in oxygen.", notes: [
      ["Path", "The right ventricle, through the pulmonary valve; about 5 cm, in front of the ascending aorta, then splitting under the arch into the right and left pulmonary arteries."],
      ["Feeds", "Oxygen-poor blood to both lungs. With its branches, the only artery in the adult carrying oxygen-poor blood."],
      ["When it goes wrong", "A large clot lodging at its split (saddle embolus) can stop the circulation; raised pressure in it is pulmonary hypertension."],
      ["Word by word", "Pulmonary: lung. Trunk: main stem."]
    ] },
    pulmonary_arteries: { name: "Pulmonary arteries", hint: "Carry oxygen-poor blood to the lungs", about: "Most arteries carry blood that’s rich in oxygen. These are the exception, because their blood is on its way to pick some up.", notes: [
      ["Path", "The pulmonary trunk, one to each lung, entering at the hilum beside the main bronchus and splitting lobe by lobe, then segment by segment."],
      ["Feeds", "The capillaries around the alveoli, where the blood picks up oxygen; the lung tissue itself is fed by the bronchial arteries. Drawn blue, the usual color for vessels with oxygen-poor blood."],
      ["When it goes wrong", "Pulmonary embolism: a clot from a leg vein travels up through the right heart and lodges in a lobar or segmental artery, causing sudden breathlessness, chest pain and low oxygen."],
      ["Word by word", "Pulmonary: lung."]
    ] },
    pulmonary_veins: { name: "Pulmonary veins", hint: "Bring oxygen-rich blood back from the lungs", about: "Most veins carry blood that’s low in oxygen. These are the exception, so they’re drawn red. There are usually four, two from each lung.", notes: [
      ["Path", "Two from each lung (a superior and an inferior), from the lung’s hilum straight into the back of the left atrium."],
      ["Drains", "Oxygen-rich blood from the lungs. The only veins in the adult that carry oxygen-rich blood, so they are drawn red."],
      ["When it goes wrong", "Atrial fibrillation usually starts from stray electrical foci where these veins enter the left atrium; ablation isolates them with a ring of scar."],
      ["Word by word", "Pulmonary: lung."]
    ] },
    svc: { name: "Superior vena cava", hint: "Brings blood back from the head and arms", about: "A big vein that empties into the top of the right atrium.", also: ["SVC"], notes: [
      ["Path", "The two brachiocephalic veins joining behind the first right rib cartilage; 7 cm down into the top of the right atrium. The azygos vein arches into its back."],
      ["Drains", "Everything above the diaphragm except the heart and lungs: head, neck, arms and chest wall."],
      ["When it goes wrong", "A lung cancer pressing on it gives a swollen, purple-red face and arms with bulging neck veins (superior vena cava obstruction). The tips of central lines sit at its lower end."],
      ["Word by word", "Superior: upper. Vena: vein. Cava: hollow."]
    ] },
    ivc: { name: "Inferior vena cava", hint: "Brings blood back from the belly and legs", about: "The body’s widest vein. It climbs beside the spine and empties into the bottom of the right atrium.", also: ["IVC"], notes: [
      ["Path", "The two common iliac veins joining at L5; up the right side of the aorta, in a groove on the back of the liver, and through the diaphragm at T8 into the floor of the right atrium."],
      ["Drains", "Everything below the diaphragm: legs, pelvis, kidneys, gonads, and the liver (which brings the gut’s blood via the hepatic veins)."],
      ["When it goes wrong", "Late in pregnancy, the uterus presses on it when the woman lies on her back, and she feels faint. A filter can be placed in it to catch leg clots."],
      ["Word by word", "Inferior: lower. Vena: vein. Cava: hollow."]
    ] },
    common_carotid: { name: "Common carotid artery", hint: "The pulse in the neck", also: ["CCA"], notes: [
      ["Path", "The right one from the brachiocephalic trunk, the left straight off the aortic arch; up the neck beside the trachea in the carotid sheath with the internal jugular vein and vagus nerve."],
      ["Feeds", "Splits at the top of the thyroid cartilage (C4) into the external and internal carotids; no branches of its own. The split holds the carotid sinus (blood-pressure sensor) and carotid body (oxygen sensor)."],
      ["When it goes wrong", "The pulse felt beside the voice box; pressing on the sinus can slow the heart. Plaque at the split can send clots to the brain."],
      ["Word by word", "Common: shared. Carotid: stupor (pressing it can make you faint)."]
    ] },
    ext_carotid: { name: "External carotid artery", hint: "Face, scalp, jaw", also: ["ECA"], notes: [
      ["Path", "The common carotid at C4, up through the parotid gland to behind the neck of the jaw."],
      ["Feeds", "The face, scalp, jaws, tongue, throat and thyroid, by eight branches: superior thyroid, ascending pharyngeal, lingual, facial, occipital, posterior auricular, and its two end branches, the maxillary and superficial temporal (the superior thyroid, lingual and posterior auricular arteries are not in this model)."],
      ["When it goes wrong", "Its branches bleed heavily in face and scalp wounds, but the artery can be tied off: the other side takes over."],
      ["Word by word", "External: outer. Carotid: stupor (pressing it can make you faint)."]
    ] },
    int_carotid: { name: "Internal carotid artery", hint: "To the brain and eye, with no branches in the neck", also: ["ICA"], notes: [
      ["Path", "The common carotid at C4, straight up the neck without branching, through the carotid canal in the temporal bone and the cavernous sinus into the skull."],
      ["Feeds", "The front two-thirds of the brain (as the anterior and middle cerebral arteries) and the eye (ophthalmic artery)."],
      ["When it goes wrong", "A common source of strokes: plaque at its origin, or a tear in its wall (dissection), sends clots up to the brain. Carotid endarterectomy removes the plaque."],
      ["Word by word", "Internal: inner. Carotid: stupor (pressing it can make you faint)."]
    ] },
    vertebral_a: { name: "Vertebral artery", hint: "Up through holes in the neck vertebrae to the brain", notes: [
      ["Path", "The first part of the subclavian artery, up through the holes in the transverse processes of C6 to C1, around the back of the atlas and through the foramen magnum."],
      ["Feeds", "The spinal cord (anterior spinal artery) and the underside of the cerebellum (posterior inferior cerebellar artery). The two then join to form the basilar artery, which feeds the brainstem, the cerebellum and the back of the brain."],
      ["When it goes wrong", "A sudden neck twist, sometimes neck manipulation, can tear its wall (dissection): a stroke of the brainstem or cerebellum in a young person."],
      ["Word by word", "Vertebral: of the vertebrae."]
    ] },
    asc_pharyngeal: { name: "Ascending pharyngeal artery", hint: "The throat", notes: [
      ["Path", "The inner side of the external carotid, near its start; the smallest branch."],
      ["Feeds", "The pharynx, the soft palate, the middle ear and part of the dura."],
      ["Word by word", "Ascending: rising. Pharyngeal: throat."]
    ] },
    thyrocervical: { name: "Thyrocervical trunk and its branches", hint: "A short stem to the thyroid, neck and shoulder blade", notes: [
      ["Path", "The first part of the subclavian artery, a short thick stem at the inner border of scalenus anterior."],
      ["Feeds", "The thyroid, the neck muscles and the shoulder-blade muscles, by the inferior thyroid, transverse cervical and suprascapular arteries."],
      ["Word by word", "Thyrocervical: thyroid + neck. Trunk: main stem."]
    ] },
    costocervical: { name: "Costocervical trunk", hint: "Deep neck muscles and the top two rib spaces", notes: [
      ["Path", "The back of the subclavian artery, arching back over the dome of the lung."],
      ["Feeds", "The deep neck muscles (deep cervical artery) and the first two rib spaces (supreme intercostal artery)."],
      ["Word by word", "Costocervical: rib + neck. Trunk: main stem."]
    ] },
    int_jugular: { name: "Internal jugular vein", hint: "The brain’s main drain, beside the carotid", also: ["IJV"], notes: [
      ["Path", "The sigmoid sinus, out of the skull through the jugular foramen; down the neck in the carotid sheath, joining the subclavian vein behind the inner end of the collarbone to form the brachiocephalic vein."],
      ["Drains", "The brain, the face (via the facial and retromandibular veins) and the neck."],
      ["When it goes wrong", "Its pulse (the jugular venous pulse) shows the pressure in the right heart. It is a standard site for central lines and dialysis catheters."],
      ["Word by word", "Internal: inner. Jugular: throat."]
    ] },
    ext_jugular: { name: "External jugular vein", hint: "The one you can see on the side of the neck", notes: [
      ["Path", "The retromandibular and posterior auricular veins joining behind the angle of the jaw; obliquely down over the sternocleidomastoid into the subclavian vein."],
      ["Drains", "The scalp and the side of the face."],
      ["When it goes wrong", "The vein that stands out on the neck when a person strains or shouts; it swells in right-heart failure."],
      ["Word by word", "External: outer. Jugular: throat."]
    ] },
    ant_jugular: { name: "Anterior jugular vein", hint: "Front of the neck", notes: [
      ["Path", "Small veins under the chin, down either side of the midline of the neck into the external jugular or subclavian vein."],
      ["Drains", "The front of the neck."],
      ["Word by word", "Anterior: front. Jugular: throat."]
    ] },
    vertebral_v: { name: "Vertebral vein", hint: "Beside the vertebral artery", notes: [
      ["Path", "A plexus around the vertebral artery in the neck, down through the transverse foramina into the brachiocephalic vein."],
      ["Drains", "The deep neck muscles and the spinal venous plexuses."],
      ["Word by word", "Vertebral: of the vertebrae."]
    ] },
    sup_thyroid_v: { name: "Superior thyroid vein", hint: "The top of the thyroid", notes: [
      ["Path", "The top of the thyroid, into the internal jugular vein."],
      ["Drains", "The upper thyroid and the larynx."],
      ["Word by word", "Superior: upper."]
    ] },
    lingual_v: { name: "Lingual vein", hint: "The tongue", notes: [
      ["Path", "The tongue, into the internal jugular vein."],
      ["Drains", "The tongue and the floor of the mouth."],
      ["Word by word", "Lingual: tongue."]
    ] },
    facial_a: { name: "Facial artery", hint: "Winds over the jaw to the corner of the eye", notes: [
      ["Path", "The external carotid, just above the lingual artery; loops under the jaw, over its lower edge in front of the masseter, then winds up past the mouth to the inner corner of the eye."],
      ["Feeds", "The tonsil (tonsillar branch), the submandibular gland, the lips (labial arteries), the nose and the eye’s inner corner (angular artery), and the chin (submental artery)."],
      ["When it goes wrong", "Its pulse is felt on the lower edge of the jaw, in front of the masseter. The face’s rich blood supply makes its wounds bleed freely and heal well."],
      ["Word by word", "Facial: of the face."]
    ] },
    sup_temporal: { name: "Superficial temporal artery", hint: "The pulse in front of the ear", notes: [
      ["Path", "The smaller end branch of the external carotid, out of the top of the parotid gland in front of the ear and up over the temple."],
      ["Feeds", "The scalp of the temple and forehead (frontal branch) and above the ear (parietal branch), the side of the face (transverse facial artery) and the ear."],
      ["When it goes wrong", "Its pulse is felt just in front of the ear. Inflamed and tender in giant-cell arteritis in older people (headache, jaw pain on chewing, risk of blindness): a biopsy of it makes the diagnosis."],
      ["Word by word", "Superficial: near the surface. Temporal: temple."]
    ] },
    occipital_a: { name: "Occipital artery", hint: "Back of the scalp", notes: [
      ["Path", "The back of the external carotid, along the lower edge of the digastric, in a groove on the skull on the inner side of the mastoid process, then up over the back of the head."],
      ["Feeds", "The back of the scalp, the sternocleidomastoid and the deep neck muscles."],
      ["Word by word", "Occipital: back of the head."]
    ] },
    maxillary: { name: "Maxillary artery", hint: "Deep face: jaw, teeth, nose, palate", notes: [
      ["Path", "The larger end branch of the external carotid, behind the neck of the jaw, forward through the infratemporal fossa to the pterygopalatine fossa behind the upper jaw."],
      ["Feeds", "The deep face: the lower teeth and chin (inferior alveolar), the dura (middle meningeal), the chewing muscles (deep temporal, masseteric and pterygoid branches), the cheek (buccal), the upper teeth (posterior superior alveolar, infraorbital), the palate (palatine) and the nose (sphenopalatine)."],
      ["When it goes wrong", "Its sphenopalatine branch is the usual source of severe nosebleeds from the back of the nose; its middle meningeal branch is torn in skull fractures at the temple."],
      ["Word by word", "Maxillary: of the maxilla."]
    ] },
    middle_meningeal: { name: "Middle meningeal artery", hint: "Feeds the lining of the brain, and can tear in a skull fracture at the temple", notes: [
      ["Path", "The maxillary artery behind the jaw, up through the foramen spinosum into the skull; fans out in grooves on the inside of the temporal and parietal bones."],
      ["Feeds", "The dura and the skull bones; not the brain itself."],
      ["When it goes wrong", "A blow to the temple (pterion) can tear it: an epidural hematoma, a clot between skull and dura that can kill after a lucid interval. A surgical emergency."],
      ["Word by word", "Meningeal: of the meninges (brain covers)."]
    ] },
    ophthalmic: { name: "Ophthalmic artery", hint: "The eye and the forehead", notes: [
      ["Path", "The internal carotid just as it leaves the cavernous sinus, forward through the optic canal beneath the optic nerve into the eye socket."],
      ["Feeds", "The eye (central retinal and ciliary arteries), the tear gland, the eye muscles, the eyelids, the roof of the nose (ethmoidal arteries) and the forehead (supraorbital and supratrochlear arteries)."],
      ["When it goes wrong", "A clot in it, or in its central retinal branch, causes sudden loss of sight in one eye (amaurosis fugax when the loss passes, a retinal artery occlusion when it does not)."],
      ["Word by word", "Ophthalmic: eye."]
    ] },
    facial_v: { name: "Facial vein", hint: "Drains the face into the internal jugular", notes: [
      ["Path", "Starts as the angular vein at the inner corner of the eye and runs down behind the facial artery to the jaw. There it joins the anterior division of the retromandibular vein (as the common facial vein) and ends in the internal jugular vein."],
      ["Drains", "The face: eyelids, nose, lips, cheek and chin."],
      ["When it goes wrong", "Blood in it can flow either way, and it links to the cavernous sinus via the angular and ophthalmic veins, so an infection near the nose (the “danger triangle”) can spread into the skull."],
      ["Word by word", "Facial: of the face."]
    ] },
    retromandibular_v: { name: "Retromandibular vein", hint: "Behind the jaw", notes: [
      ["Path", "The superficial temporal and maxillary veins joining in the parotid gland, down behind the jaw; splits into an anterior division (to the facial vein) and a posterior one (to the external jugular)."],
      ["Drains", "The temple, the deep face and the parotid."],
      ["When it goes wrong", "A landmark in parotid surgery: the branches of the facial nerve lie just superficial to it."],
      ["Word by word", "Retromandibular: behind the mandible."]
    ] },
    stemporal_v: { name: "Superficial temporal veins", hint: "The temple", notes: [
      ["Path", "The scalp of the temple, down in front of the ear into the retromandibular vein."],
      ["Drains", "The side of the scalp."],
      ["Word by word", "Superficial: near the surface. Temporal: temple."]
    ] },
    maxillary_v: { name: "Maxillary veins", hint: "The deep face", notes: [
      ["Path", "The pterygoid venous plexus in the infratemporal fossa, back to join the superficial temporal vein in the parotid."],
      ["Drains", "The deep face, the chewing muscles and the nose."],
      ["Word by word", "Maxillary: of the maxilla."]
    ] },
    occipital_v: { name: "Occipital vein", hint: "Back of the scalp", notes: [
      ["Path", "The back of the scalp, down into the deep neck veins and the vertebral vein."],
      ["Drains", "The back of the scalp."],
      ["Word by word", "Occipital: back of the head."]
    ] },
    post_auricular_v: { name: "Posterior auricular vein", hint: "Behind the ear", notes: [
      ["Path", "Behind the ear, down to join the retromandibular vein and form the external jugular."],
      ["Drains", "The scalp behind the ear."],
      ["Word by word", "Posterior: back. Auricular: ear."]
    ] },
    ophthalmic_v: { name: "Ophthalmic veins", hint: "Eye socket to the cavernous sinus", notes: [
      ["Path", "The eye socket, back through the superior orbital fissure into the cavernous sinus."],
      ["Drains", "The eyeball, the eye muscles and the eyelids; the superior one links to the angular vein on the face."],
      ["When it goes wrong", "The route by which face infections reach the cavernous sinus."],
      ["Word by word", "Ophthalmic: eye."]
    ] },
    basilar: { name: "Basilar artery", hint: "The two vertebral arteries joined, running up the brainstem", notes: [
      ["Path", "The two vertebral arteries joining at the bottom of the pons; up the midline groove on the front of the pons to split into the two posterior cerebral arteries."],
      ["Feeds", "The pons (pontine branches), the inner ear and front of the cerebellum (anterior inferior cerebellar artery), the top of the cerebellum (superior cerebellar artery) and, through the posterior cerebrals, the back of the brain."],
      ["When it goes wrong", "A clot blocking it can cause locked-in syndrome: awake but unable to move anything except the eyes."],
      ["Word by word", "Basilar: of the base (of the skull)."]
    ] },
    pontine_branches: { name: "Pontine branches of the basilar artery", hint: "Tiny twigs into the pons", notes: [
      ["Path", "The sides of the basilar artery, many tiny twigs."],
      ["Feeds", "The pons."],
      ["When it goes wrong", "A block in one causes a small-vessel (lacunar) stroke."],
      ["Word by word", "Pontine: of the pons. Basilar: of the base (of the skull)."]
    ] },
    aca: { name: "Anterior cerebral artery", hint: "The inner side of the brain’s front", also: ["ACA"], notes: [
      ["Path", "The internal carotid’s smaller end branch, forward and in above the optic nerve, joined to its twin by the anterior communicating artery, then up and back in the midline over the corpus callosum."],
      ["Feeds", "The inner surface of the frontal and parietal lobes, including the leg area of the motor and sensory strips."],
      ["When it goes wrong", "A stroke here weakens the opposite leg more than the arm, and can cause apathy and incontinence."],
      ["Word by word", "Anterior: front. Cerebral: brain."]
    ] },
    acom: { name: "Anterior communicating artery", hint: "A short link between the two anterior cerebral arteries", also: ["ACom"], notes: [
      ["Path", "A short link between the two anterior cerebral arteries, in front of the optic chiasm; the front of the circle of Willis."],
      ["Feeds", "Lets one carotid feed both halves of the front of the brain if the other is blocked."],
      ["When it goes wrong", "The most common site of a berry aneurysm. Its rupture is the classic subarachnoid hemorrhage: a sudden, severe “worst ever” headache."],
      ["Word by word", "Anterior: front. Communicating: connecting."]
    ] },
    mca: { name: "Middle cerebral artery", hint: "The outer side of the brain", also: ["MCA"], notes: [
      ["Path", "The internal carotid’s larger end branch, sideways along the sylvian fissure, then over the insula and out onto the side of the hemisphere."],
      ["Feeds", "Most of the outer surface of the frontal, parietal and temporal lobes (face, arm, speech and hearing areas) and, by its deep striate branches, the internal capsule and basal ganglia."],
      ["When it goes wrong", "The most common stroke: the opposite face and arm weak and numb, with loss of language (aphasia) if on the left, or neglect of one side if on the right. Clots in its M1 stem can be pulled out with a catheter (thrombectomy)."],
      ["Word by word", "Cerebral: brain."]
    ] },
    pca: { name: "Posterior cerebral artery", hint: "The back of the brain, for vision", also: ["PCA"], notes: [
      ["Path", "The end of the basilar artery, around the midbrain just above the oculomotor nerve, back under the temporal lobe to the occipital lobe."],
      ["Feeds", "The occipital lobe (the visual cortex), the underside of the temporal lobe, the thalamus and the midbrain."],
      ["When it goes wrong", "A stroke here blinds half the visual field on the opposite side (homonymous hemianopia), sometimes with the patient unaware of it."],
      ["Word by word", "Posterior: back. Cerebral: brain."]
    ] },
    pcom: { name: "Posterior communicating artery", hint: "Links the carotid and basilar systems", also: ["PCom"], notes: [
      ["Path", "The internal carotid, back to join the posterior cerebral artery; the sides of the circle of Willis."],
      ["Feeds", "Links the front (carotid) and back (basilar) circulations; small branches to the thalamus and optic tract."],
      ["When it goes wrong", "An aneurysm on it can press on the oculomotor nerve: a drooping eyelid, a wide pupil and an eye turned down and out."],
      ["Word by word", "Posterior: back. Communicating: connecting."]
    ] },
    cerebellar: { name: "Cerebellar arteries", hint: "Three pairs, for the back and underside of the brain", notes: [
      ["Path", "Three pairs: the posterior inferior from the vertebral arteries, the anterior inferior and superior from the basilar."],
      ["Feeds", "The cerebellum, with the brainstem alongside each."],
      ["When it goes wrong", "A block causes vertigo, vomiting and clumsiness on the same side; a block of the posterior inferior artery gives the lateral medullary (Wallenberg) syndrome."],
      ["Word by word", "Cerebellar: little brain."]
    ] },
    ant_spinal: { name: "Anterior spinal artery", hint: "Down the front of the spinal cord", notes: [
      ["Path", "Two twigs from the vertebral arteries joining into one vessel, down the front of the spinal cord."],
      ["Feeds", "The front two-thirds of the spinal cord along its whole length, reinforced along the way by segmental arteries."],
      ["When it goes wrong", "Anterior spinal artery syndrome: paralysis and loss of pain and temperature below the level, with position sense spared."],
      ["Word by word", "Anterior: front. Spinal: of the spine."]
    ] },
    dural_sinuses: { name: "Dural venous sinuses", hint: "The brain’s drainage channels", also: ["Dural sinuses"], notes: [
      ["Path", "Channels between the two layers of the dura, with no valves: the superior sagittal sinus along the top, the inferior sagittal and straight sinuses in the midline, the transverse and sigmoid sinuses around the back, and the cavernous sinuses beside the pituitary. They drain into the internal jugular veins."],
      ["Drains", "The brain (by the cerebral veins), the meninges and, through emissary veins, the scalp; the superior sagittal sinus also absorbs the cerebrospinal fluid."],
      ["When it goes wrong", "Can clot (venous sinus thrombosis), especially around pregnancy and childbirth and with birth control pills: headache, seizures, raised pressure in the skull. Infection spreads to the cavernous sinus from the face."],
      ["Word by word", "Dural: of the dura (tough brain cover). Venous: of veins. Sinuses: hollow spaces."]
    ] },
    brachiocephalic_trunk: { name: "Brachiocephalic trunk", hint: "First branch of the arch; to the right arm and right side of the head", also: ["Innominate artery", "Brachiocephalic artery"], notes: [
      ["Path", "The first and biggest branch of the aortic arch, up and to the right behind the manubrium, splitting behind the right sternoclavicular joint."],
      ["Feeds", "The right subclavian artery (right arm) and the right common carotid (right side of the head and neck). There is no left one: the left carotid and subclavian come straight off the arch."],
      ["When it goes wrong", "Can be eroded by a tracheostomy tube: a massive bleed into the windpipe."],
      ["Word by word", "Brachiocephalic: arm + head. Trunk: main stem."]
    ] },
    subclavian_a: { name: "Subclavian artery", hint: "Under the collarbone, on its way to the arm", notes: [
      ["Path", "The right one from the brachiocephalic trunk, the left straight off the arch; arches over the dome of the lung and the first rib behind the scalenus anterior, becoming the axillary artery at the outer edge of the first rib."],
      ["Feeds", "The arm (as the axillary artery), the brain (vertebral artery), the chest wall (internal thoracic artery), the thyroid and shoulder (thyrocervical trunk) and the deep neck (costocervical trunk)."],
      ["When it goes wrong", "Pinched between the first rib and the collarbone in thoracic outlet syndrome. A narrowing near its start can make the arm draw blood backward down the vertebral artery (subclavian steal)."],
      ["Word by word", "Subclavian: below the clavicle."]
    ] },
    thoracic_aorta: { name: "Thoracic aorta", hint: "The descending aorta in the chest, left of the spine", also: ["Descending aorta", "Descending thoracic aorta"], notes: [
      ["Path", "The arch at T4, down the left of the vertebral bodies behind the heart and the esophagus, through the diaphragm at T12."],
      ["Feeds", "The chest wall (nine pairs of posterior intercostal arteries and the subcostal arteries), the bronchi, esophagus, pericardium and the top of the diaphragm (superior phrenic arteries)."],
      ["When it goes wrong", "Can tear (dissection) or balloon (aneurysm); a dissection can cut off the branches to the spinal cord and paralyze the legs."],
      ["Word by word", "Thoracic: chest."]
    ] },
    post_intercostal_a: { name: "Posterior intercostal arteries", hint: "From the aorta, one under each rib", notes: [
      ["Path", "The back of the thoracic aorta, one for each of the lower nine rib spaces (the top two come from the costocervical trunk); along the groove under each rib with the vein above and the nerve below."],
      ["Feeds", "The muscles and skin of the chest wall, the ribs, the spinal cord (spinal branches) and the breast."],
      ["When it goes wrong", "A chest drain goes in just above a rib to miss them. Enlarged in coarctation, notching the ribs on X-ray."],
      ["Word by word", "Posterior: back. Intercostal: between the ribs."]
    ] },
    sup_phrenic_a: { name: "Superior phrenic arteries", hint: "Top of the diaphragm", notes: [
      ["Path", "The lower thoracic aorta, small twigs down onto the diaphragm."],
      ["Feeds", "The top of the diaphragm."],
      ["Word by word", "Superior: upper. Phrenic: diaphragm."]
    ] },
    internal_thoracic: { name: "Internal thoracic artery", hint: "Behind the breastbone, and often used for bypass grafts", also: ["Internal mammary artery"], notes: [
      ["Path", "The subclavian artery, down behind the costal cartilages a finger-breadth from the edge of the sternum, splitting at the sixth space into the superior epigastric and musculophrenic arteries."],
      ["Feeds", "The front chest wall (anterior intercostal branches), the breast, the pericardium, the upper abdominal wall (superior epigastric) and the diaphragm (musculophrenic)."],
      ["When it goes wrong", "The left one is the preferred coronary bypass graft: still attached at its top, it is swung down and stitched to the anterior interventricular (LAD) artery, and often stays open for decades."],
      ["Word by word", "Internal: inner. Thoracic: chest."]
    ] },
    brachiocephalic_v: { name: "Brachiocephalic vein", hint: "The jugular and subclavian veins joined", also: ["Innominate vein"], notes: [
      ["Path", "The internal jugular and subclavian veins joining behind the sternoclavicular joint; the left one is longer, crossing behind the manubrium to join the right one and form the superior vena cava."],
      ["Drains", "One side of the head, neck and arm each, plus the thyroid (inferior thyroid veins), the chest wall (internal thoracic veins) and the vertebral veins."],
      ["When it goes wrong", "The left one can be squeezed between the sternum and the aortic arch; central lines pass through both."],
      ["Word by word", "Brachiocephalic: arm + head."]
    ] },
    subclavian_v: { name: "Subclavian vein", hint: "The arm’s blood, under the collarbone", notes: [
      ["Path", "The axillary vein renamed at the first rib, in front of the scalenus anterior (the artery runs behind it), joining the internal jugular to form the brachiocephalic vein."],
      ["Drains", "The arm, the shoulder and the chest wall; it receives the external jugular vein and, on the left, the thoracic duct."],
      ["When it goes wrong", "A classic site for central lines (under the collarbone); clots in it after heavy arm use (Paget–Schroetter) or around a pacemaker lead."],
      ["Word by word", "Subclavian: below the clavicle."]
    ] },
    azygos: { name: "Azygos system", hint: "Drains the chest wall into the superior vena cava", notes: [
      ["Path", "Right side: the azygos vein, from the ascending lumbar and subcostal veins up the right of the spine, arching over the root of the right lung into the superior vena cava. Left side: the hemiazygos (lower) and accessory hemiazygos (upper) veins, crossing the spine to join the azygos vein."],
      ["Drains", "The posterior intercostal veins of both sides, the esophagus, bronchi and pericardium; a bypass between the inferior and superior venae cavae."],
      ["When it goes wrong", "If the inferior vena cava is blocked, the azygos system carries the lower body’s blood to the heart. Its links with the stomach’s veins at the lower esophagus swell into varices in liver disease."],
      ["Word by word", "Azygos: unpaired."]
    ] },
    int_thoracic_v: { name: "Internal thoracic veins", hint: "With the artery, into the brachiocephalic", also: ["Internal mammary veins"], notes: [
      ["Path", "With the internal thoracic artery, from the musculophrenic and superior epigastric veins, up into the brachiocephalic vein."],
      ["Drains", "The front of the chest wall, the breast and the upper abdominal wall."],
      ["Word by word", "Internal: inner. Thoracic: chest."]
    ] },
    sup_phrenic_v: { name: "Right superior phrenic vein", hint: "The top of the diaphragm", notes: [
      ["Path", "The top of the diaphragm, into the azygos vein."],
      ["Drains", "The diaphragm."],
      ["Word by word", "Superior: upper. Phrenic: diaphragm."]
    ] },
    abdominal_aorta: { name: "Abdominal aorta", hint: "From the diaphragm down to where it splits", notes: [
      ["Path", "The thoracic aorta, through the diaphragm at T12, down the left of the midline in front of the spine to split at L4 (the level of the navel) into the two common iliac arteries."],
      ["Feeds", "Three unpaired branches to the gut (celiac at T12, superior mesenteric at L1, inferior mesenteric at L3), paired branches to the adrenals, kidneys (L1–2) and gonads, the diaphragm (inferior phrenic), the back wall (lumbar arteries) and the sacrum (median sacral)."],
      ["When it goes wrong", "Balloons with age into an aneurysm, felt as a pulsing lump above the navel; rupture is usually fatal, so many countries screen men from age 65."],
      ["Word by word", "Abdominal: belly."]
    ] },
    celiac: { name: "Celiac trunk", hint: "Stomach, liver, spleen, pancreas", also: ["Celiac artery", "Coeliac trunk"], notes: [
      ["Path", "The front of the aorta just below the diaphragm (T12), a stem about 1 cm long that splits at once into three."],
      ["Feeds", "The foregut (lower esophagus, stomach, first half of the duodenum, liver, gallbladder and pancreas) and the spleen, by the left gastric, splenic and common hepatic arteries."],
      ["When it goes wrong", "Can be squeezed by the diaphragm’s median arcuate ligament; its branches bleed in peptic ulcers."],
      ["Word by word", "Coeliac: of the belly. Trunk: main stem."]
    ] },
    sma: { name: "Superior mesenteric artery", hint: "The small intestine and the right side of the colon", also: ["SMA"], notes: [
      ["Path", "The front of the aorta at L1, just below the celiac trunk, down behind the pancreas and over the third part of the duodenum into the root of the mesentery."],
      ["Feeds", "The midgut: the rest of the duodenum, the whole small bowel, the appendix, the cecum, the ascending colon and two-thirds of the transverse colon."],
      ["When it goes wrong", "A clot in it kills the small bowel within hours (mesenteric ischemia: severe pain, but little to find on examination). It can also pinch the duodenum or the left renal vein against the aorta."],
      ["Word by word", "Superior: upper. Mesenteric: mesentery."]
    ] },
    ima: { name: "Inferior mesenteric artery", hint: "The left side of the colon and the rectum", also: ["IMA"], notes: [
      ["Path", "The front of the aorta at L3, a few centimeters above its split, down and left behind the peritoneum."],
      ["Feeds", "The hindgut: the last third of the transverse colon, the descending and sigmoid colon and the upper rectum, by the left colic, sigmoid and superior rectal arteries."],
      ["When it goes wrong", "The colon at the splenic flexure, where the territories of the superior and inferior mesenteric arteries meet, suffers first when blood pressure falls (ischemic colitis)."],
      ["Word by word", "Inferior: lower. Mesenteric: mesentery."]
    ] },
    renal_a: { name: "Renal artery", hint: "One for each kidney", notes: [
      ["Path", "The sides of the aorta at L1–2, just below the superior mesenteric artery; the right one is longer and passes behind the inferior vena cava. Each splits into anterior and posterior branches at the hilum, then into segmental arteries."],
      ["Feeds", "The kidney and the adrenal (inferior suprarenal artery) and the ureter. Together they take a fifth of the heart’s output."],
      ["When it goes wrong", "Narrowing (atheroma, or fibromuscular dysplasia in young women) causes high blood pressure and a small kidney."],
      ["Word by word", "Renal: kidney."]
    ] },
    gonadal_a: { name: "Testicular artery", hint: "To the testicle, all the way from the aorta", also: ["Gonadal artery"], notes: [
      ["Path", "The front of the aorta just below the renal arteries; long and thin, down the back wall over the ureter to the deep inguinal ring and down the cord to the testis (in women the ovarian artery runs to the ovary in the pelvis)."],
      ["Feeds", "The testis and epididymis (the ovary and uterine tube in women)."],
      ["When it goes wrong", "The testis drains to lymph nodes beside the aorta, along the path of this artery, so a testicular tumor spreads there, not to the groin."],
      ["Word by word", "Testicular: of the testis."]
    ] },
    inf_suprarenal: { name: "Inferior suprarenal artery", hint: "Adrenal gland, from the renal artery", notes: [
      ["Path", "The renal artery, up to the adrenal gland."],
      ["Feeds", "The adrenal (suprarenal) gland, with the superior and middle suprarenal arteries."],
      ["Word by word", "Inferior: lower. Suprarenal: above the kidney."]
    ] },
    inf_phrenic_a: { name: "Inferior phrenic artery", hint: "Underside of the diaphragm", notes: [
      ["Path", "The aorta just under the diaphragm (or the celiac trunk)."],
      ["Feeds", "The underside of the diaphragm and the adrenal (superior suprarenal artery)."],
      ["Word by word", "Inferior: lower. Phrenic: diaphragm."]
    ] },
    lumbar_a: { name: "Lumbar arteries", hint: "Four pairs off the back of the aorta", notes: [
      ["Path", "The back of the aorta, four pairs, around the sides of the lumbar vertebrae like the intercostals."],
      ["Feeds", "The back muscles, the spinal cord and its coverings, and the abdominal wall."],
      ["When it goes wrong", "Can keep filling an aneurysm sac after a stent graft (type II endoleak)."],
      ["Word by word", "Lumbar: lower back."]
    ] },
    renal_v: { name: "Renal vein", hint: "From each kidney, with the left one crossing in front of the aorta", notes: [
      ["Path", "The hilum of each kidney, in front of the renal artery, into the inferior vena cava at L1–2. The left one is three times longer, crossing in front of the aorta, between it and the superior mesenteric artery, and receives the left gonadal and left suprarenal veins."],
      ["Drains", "The kidney; on the left also the gonad and the adrenal."],
      ["When it goes wrong", "The left one can be squeezed between the aorta and the superior mesenteric artery (nutcracker syndrome); a kidney tumor can grow along it into the inferior vena cava."],
      ["Word by word", "Renal: kidney."]
    ] },
    intrarenal_v: { name: "Intrarenal veins", hint: "Inside the kidney", notes: [
      ["Path", "Between the kidney’s pyramids, joining at the hilum into the renal vein."],
      ["Drains", "The kidney."],
      ["Word by word", "Intrarenal: within the kidney."]
    ] },
    hepatic_v: { name: "Hepatic veins", hint: "From the liver into the inferior vena cava", notes: [
      ["Path", "Three big veins (right, middle, left) from the top of the liver, straight into the inferior vena cava just below the diaphragm; no part lies outside the liver."],
      ["Drains", "The liver: all the blood brought in by the portal vein and hepatic artery."],
      ["When it goes wrong", "Blocked in Budd–Chiari syndrome: a swollen, painful liver and fluid in the abdomen."],
      ["Word by word", "Hepatic: liver."]
    ] },
    gonadal_v: { name: "Testicular vein", hint: "From the testicle, with the left one joining the renal vein", also: ["Gonadal vein"], notes: [
      ["Path", "The testis, up the cord as the pampiniform plexus, then along the back wall: the right one into the inferior vena cava, the left one into the left renal vein."],
      ["Drains", "The testis (in women the ovarian vein drains the ovary)."],
      ["When it goes wrong", "The left one drains at a right angle into a vein with higher pressure, so most varicoceles are on the left."],
      ["Word by word", "Testicular: of the testis."]
    ] },
    lumbar_v: { name: "Lumbar veins", hint: "Into the IVC", notes: [
      ["Path", "The back wall, four pairs, into the back of the inferior vena cava and the ascending lumbar veins."],
      ["Drains", "The back muscles and the vertebral venous plexuses."],
      ["Word by word", "Lumbar: lower back."]
    ] },
    portal: { name: "Hepatic portal system", hint: "Carries blood from the gut to the liver", also: ["Portal system"], notes: [
      ["Path", "The superior mesenteric and splenic veins join behind the neck of the pancreas. The portal vein runs up in the free edge of the lesser omentum, behind the bile duct and hepatic artery, and its branches end in the liver’s sinusoids. It links two capillary beds (gut and liver) and has no valves."],
      ["Drains", "The whole gut from lower esophagus to upper rectum, plus the spleen, pancreas and gallbladder: nutrient-rich blood to the liver for processing."],
      ["When it goes wrong", "Cirrhosis raises the pressure in it (portal hypertension): blood takes detours through varices in the esophagus (which can bleed fatally), around the navel and in the rectum, and fluid fills the abdomen (ascites)."],
      ["Word by word", "Hepatic: liver. Portal: gateway."]
    ] },
    common_iliac_a: { name: "Common iliac artery", hint: "The aorta’s two end branches", notes: [
      ["Path", "The aorta’s split at L4, down and out for about 5 cm to the pelvic brim, splitting in front of the sacroiliac joint into the external and internal iliac arteries. The ureter crosses the split."],
      ["Feeds", "Nothing of its own but the two iliacs: the leg (external) and the pelvis (internal)."],
      ["When it goes wrong", "Plaque here causes buttock and thigh pain on walking; stents can be placed in it through the groin."],
      ["Word by word", "Common: shared. Iliac: of the ilium."]
    ] },
    external_iliac_a: { name: "External iliac artery", hint: "Along the pelvic brim; becomes the femoral", notes: [
      ["Path", "The common iliac, along the brim of the pelvis on the psoas to pass under the inguinal ligament, where it becomes the femoral artery."],
      ["Feeds", "The leg (as the femoral artery), plus the inferior epigastric artery (abdominal wall) and the deep circumflex iliac artery (hip bone)."],
      ["When it goes wrong", "Narrowing gives thigh pain on walking (claudication) and a weak groin pulse."],
      ["Word by word", "External: outer. Iliac: of the ilium."]
    ] },
    internal_iliac: { name: "Internal iliac artery", hint: "Pelvic organs and buttock", notes: [
      ["Path", "The common iliac, down into the pelvis in front of the sacroiliac joint; splits into an anterior division (the organs, the buttock and the perineum) and a posterior one (the buttock and the back wall)."],
      ["Feeds", "The bladder, rectum and genital organs (uterus and vagina in women), the buttock (gluteal arteries), the inner thigh (obturator) and the perineum (internal pudendal)."],
      ["When it goes wrong", "Tied off or plugged with coils to stop severe pelvic bleeding, from a broken pelvis or after childbirth."],
      ["Word by word", "Internal: inner. Iliac: of the ilium."]
    ] },
    inf_epigastric_a: { name: "Inferior epigastric artery", hint: "Up behind the rectus; the hernia landmark", notes: [
      ["Path", "The external iliac just above the inguinal ligament, up and in behind the rectus abdominis to meet the superior epigastric."],
      ["Feeds", "The lower rectus abdominis and the abdominal wall."],
      ["When it goes wrong", "The landmark that sorts inguinal hernias: a direct hernia bulges on its inner (medial) side, an indirect one on its outer (lateral) side. Can be hit by a badly placed laparoscopic port."],
      ["Word by word", "Inferior: lower. Epigastric: above the stomach."]
    ] },
    median_sacral: { name: "Median sacral artery", hint: "The aorta’s tail, down the sacrum", notes: [
      ["Path", "The back of the aorta just above its split, down the midline over the sacrum."],
      ["Feeds", "The sacrum, the coccyx and the back of the rectum."],
      ["Word by word", "Median: on the midline. Sacral: of the sacrum."]
    ] },
    common_iliac_v: { name: "Common iliac vein", hint: "The two join at L5 to form the IVC", notes: [
      ["Path", "The external and internal iliac veins joining in front of the sacroiliac joint; the two common iliac veins join at L5, behind the right common iliac artery, to form the inferior vena cava."],
      ["Drains", "The leg and pelvis of one side."],
      ["When it goes wrong", "The left one is squeezed by the right common iliac artery against the spine (May–Thurner syndrome), one reason deep vein thrombosis is commoner in the left leg."],
      ["Word by word", "Common: shared. Iliac: of the ilium."]
    ] },
    external_iliac_v: { name: "External iliac vein", hint: "The femoral vein, continued into the pelvis", notes: [
      ["Path", "The femoral vein renamed under the inguinal ligament, along the pelvic brim on the inner side of the artery."],
      ["Drains", "The leg and the lower abdominal wall (inferior epigastric vein)."],
      ["Word by word", "External: outer. Iliac: of the ilium."]
    ] },
    internal_iliac_v: { name: "Internal iliac vein", hint: "And its tributaries", notes: [
      ["Path", "Tributaries from the pelvic organs, buttock and perineum joining behind the internal iliac artery into a short trunk that joins the external iliac vein."],
      ["Drains", "The bladder, rectum, prostate or uterus and vagina, the buttock (gluteal veins) and the perineum (internal pudendal vein). Its plexuses link to the vertebral veins."],
      ["When it goes wrong", "Prostate cancer can reach the spine through its valveless links to the vertebral veins."],
      ["Word by word", "Internal: inner. Iliac: of the ilium."]
    ] },
    penile_v: { name: "Dorsal veins of the penis", hint: "Deep and superficial", notes: [
      ["Path", "Along the top of the penis: the deep dorsal vein under the deep fascia into the prostatic plexus, the superficial dorsal veins in the skin into the external pudendal veins."],
      ["Drains", "The erectile tissue (deep) and the skin (superficial)."],
      ["Word by word", "Dorsal: back-side."]
    ] },
    inf_epigastric_v: { name: "Inferior epigastric vein", hint: "Behind the lower abs", notes: [
      ["Path", "With the inferior epigastric artery behind the rectus, into the external iliac vein."],
      ["Drains", "The lower abdominal wall."],
      ["Word by word", "Inferior: lower. Epigastric: above the stomach."]
    ] },
    axillary: { name: "Axillary artery", hint: "Through the armpit", notes: [
      ["Path", "The subclavian artery renamed at the outer edge of the first rib, through the armpit behind the pectoralis minor (which splits it into three parts), to the lower edge of the teres major where it becomes the brachial artery. Wrapped by the cords of the brachial plexus."],
      ["Feeds", "The shoulder region: the chest wall and breast (thoracoacromial and lateral thoracic arteries), the shoulder blade (subscapular artery) and the shoulder joint and deltoid (circumflex humeral arteries)."],
      ["When it goes wrong", "Torn or stretched in shoulder dislocations and fractures of the humeral neck; the scapular anastomosis lets blood flow around a block."],
      ["Word by word", "Axillary: armpit."]
    ] },
    brachial: { name: "Brachial artery", hint: "The blood-pressure cuff artery", notes: [
      ["Path", "The axillary artery renamed at the teres major, down the inner side of the arm with the median nerve, in front of the elbow under the bicipital aponeurosis, splitting at the neck of the radius into the radial and ulnar arteries."],
      ["Feeds", "The arm: the triceps and back of the arm (deep brachial artery), the biceps and brachialis, the humerus and the elbow (collateral arteries)."],
      ["When it goes wrong", "The blood-pressure cuff squeezes it; its pulse is felt at the inner elbow. Damaged in supracondylar fractures in children: a cold hand, and Volkmann’s contracture if missed."],
      ["Word by word", "Brachial: arm."]
    ] },
    cephalic_v: { name: "Cephalic vein", hint: "Outer arm, up the groove to the shoulder", notes: [
      ["Path", "The outer end of the dorsal venous network of the hand, up the thumb side of the forearm, the outer arm and the groove between deltoid and pectoralis major, diving in below the collarbone into the axillary vein."],
      ["Drains", "The outer side of the hand, forearm and arm."],
      ["When it goes wrong", "Used for IV lines in the forearm and for dialysis fistulas at the wrist; the deltopectoral groove is where pacemaker leads go in."],
      ["Word by word", "Cephalic: the arm’s outer vein."]
    ] },
    basilic_v: { name: "Basilic vein", hint: "Up the inner arm, before it becomes the axillary vein", notes: [
      ["Path", "The inner end of the dorsal venous network, up the little-finger side of the forearm and the inner arm, piercing the deep fascia halfway up to join the brachial veins and form the axillary vein."],
      ["Drains", "The inner side of the hand, forearm and arm."],
      ["When it goes wrong", "The bigger, straighter vein of the two: used for PICC lines (peripherally inserted central catheters) and upper-arm fistulas."],
      ["Word by word", "Basilic: the arm’s inner vein."]
    ] },
    median_cubital: { name: "Median cubital vein", hint: "The blood-test vein at the elbow", notes: [
      ["Path", "A short link across the front of the elbow from the cephalic to the basilic vein, lying on the bicipital aponeurosis."],
      ["Drains", "Joins the two superficial systems."],
      ["When it goes wrong", "The vein for blood tests and donations: big, fixed, and separated from the brachial artery by the aponeurosis."],
      ["Word by word", "Median: on the midline. Cubital: of the elbow."]
    ] },
    axillary_v: { name: "Axillary vein", hint: "Through the armpit, before it becomes the subclavian vein", notes: [
      ["Path", "The basilic and brachial veins joining at the teres major, up through the armpit on the inner side of the artery, becoming the subclavian vein at the first rib."],
      ["Drains", "The whole arm (it receives the cephalic vein near its end) and the side of the chest."],
      ["When it goes wrong", "Marks the upper limit of lymph node clearance from the armpit in breast cancer surgery. Can clot around catheters and pacemaker leads."],
      ["Word by word", "Axillary: armpit."]
    ] },
    brachial_v: { name: "Brachial veins", hint: "A pair, on either side of the artery", notes: [
      ["Path", "The radial and ulnar veins joining at the elbow, two veins either side of the brachial artery, into the axillary vein."],
      ["Drains", "The deep arm."],
      ["Word by word", "Brachial: arm."]
    ] },
    circumflex_humeral_v: { name: "Circumflex humeral veins", hint: "Around the top of the upper arm bone", notes: [
      ["Path", "Round the neck of the humerus with the arteries, into the axillary vein."],
      ["Drains", "The shoulder."],
      ["Word by word", "Circumflex: bending around. Humeral: of the humerus."]
    ] },
    subscapular_v: { name: "Subscapular vein", hint: "Under and behind the shoulder blade", notes: [
      ["Path", "With the subscapular artery and its branches, into the axillary vein."],
      ["Drains", "The back of the shoulder blade and the latissimus."],
      ["Word by word", "Subscapular: under the scapula."]
    ] },
    lateral_thoracic_v: { name: "Lateral thoracic vein", hint: "Down the side of the chest", notes: [
      ["Path", "Down the side of the chest, into the axillary vein."],
      ["Drains", "The side of the chest and the breast."],
      ["Word by word", "Lateral: to the side. Thoracic: chest."]
    ] },
    suprascapular_v: { name: "Suprascapular vein", hint: "Over the shoulder blade", notes: [
      ["Path", "With the suprascapular artery, into the external jugular or subclavian vein."],
      ["Drains", "The back of the shoulder blade."],
      ["Word by word", "Suprascapular: above the scapula."]
    ] },
    radial: { name: "Radial artery", hint: "The wrist pulse", notes: [
      ["Path", "The brachial artery’s smaller end branch, down the thumb side of the forearm under the brachioradialis, over the wrist (where the pulse is felt), around the back under the thumb tendons through the snuffbox, and between the first two metacarpals into the palm to form the deep palmar arch."],
      ["Feeds", "The thumb side of the forearm, the wrist (carpal branches), the back of the hand (dorsal carpal arch) and the deep palm (deep palmar arch, with the palmar metacarpal arteries)."],
      ["When it goes wrong", "The usual pulse, felt at the wrist; the artery used for blood gases, heart catheterization and dialysis fistulas. Allen’s test checks that the ulnar artery alone can supply the hand before the radial is used."],
      ["Word by word", "Radial: radius-side."]
    ] },
    ulnar: { name: "Ulnar artery", hint: "Inner forearm; most of the palm", notes: [
      ["Path", "The brachial artery’s larger end branch, deep down the little-finger side of the forearm with the ulnar nerve, over the wrist beside the pisiform (Guyon’s canal) into the palm as the superficial palmar arch."],
      ["Feeds", "The deep forearm (common interosseous artery), the wrist and most of the fingers (superficial palmar arch and the common and proper palmar digital arteries)."],
      ["When it goes wrong", "Damaged by using the heel of the hand as a hammer (hypothenar hammer syndrome): the artery clots, and the ring and little fingers turn cold, pale and painful."],
      ["Word by word", "Ulnar: ulna-side."]
    ] },
    digital_a_hand: { name: "Digital arteries of the hand", hint: "Along each side of each finger", notes: [
      ["Path", "The palmar arches (palmar digital arteries, one along each side of each finger) and the dorsal carpal arch (dorsal metacarpal and dorsal digital arteries)."],
      ["Feeds", "The fingers: the palmar ones are the main supply, running beside the digital nerves."],
      ["When it goes wrong", "One of its two palmar digital arteries is enough to keep a finger alive, so surgeons reattaching a cut-off finger (replantation) join at least one."],
      ["Word by word", "Digital: finger or toe."]
    ] },
    forearm_deep_v: { name: "Radial and ulnar veins", hint: "Deep, paired, with the arteries", notes: [
      ["Path", "Pairs of veins (venae comitantes) alongside the radial and ulnar arteries, from the palmar venous arches up to the elbow, where they join into the brachial veins."],
      ["Drains", "The deep forearm and the hand."],
      ["Word by word", "Radial: radius-side. Ulnar: ulna-side."]
    ] },
    median_antebrachial_v: { name: "Median antebrachial vein", hint: "Middle of the front of the forearm", notes: [
      ["Path", "The palmar venous plexus, up the middle of the front of the forearm into the basilic or median cubital vein."],
      ["Drains", "The palm and the front of the forearm."],
      ["Word by word", "Median: on the midline. Antebrachial: of the forearm."]
    ] },
    dorsal_venous_network: { name: "Dorsal venous network of the hand", hint: "Where the cephalic and basilic veins begin", notes: [
      ["Path", "The dorsal digital veins joining on the back of the hand into a network that becomes the cephalic vein at the thumb side and the basilic vein at the little-finger side."],
      ["Drains", "The fingers and the back of the hand."],
      ["When it goes wrong", "A common place for an IV line: its veins are easy to see, but they move and bruise easily."],
      ["Word by word", "Dorsal: back-side. Venous: of veins."]
    ] },
    palmar_venous: { name: "Palmar venous arches", hint: "With the arterial arches", notes: [
      ["Path", "With the palmar arterial arches, from the palmar digital veins, into the radial and ulnar veins."],
      ["Drains", "The palm and fingers."],
      ["Word by word", "Palmar: palm-side. Venous: of veins."]
    ] },
    femoral: { name: "Femoral artery", hint: "The pulse in the groin", notes: [
      ["Path", "The external iliac artery renamed as it passes under the inguinal ligament, at the mid-inguinal point (halfway between the pubic symphysis and the hip bone’s front point); down the femoral triangle (nerve, artery, vein, from outside in) and the adductor canal, through the adductor hiatus to become the popliteal artery."],
      ["Feeds", "The thigh: the deep femoral artery (most of the thigh muscles and the femur), the circumflex femoral arteries (hip), and small branches to the groin skin and the lower abdomen."],
      ["When it goes wrong", "The groin pulse; the artery punctured for angiograms and heart catheterization. Often blocked in the adductor canal, especially in smokers: calf pain on walking (claudication)."],
      ["Word by word", "Femoral: thigh."]
    ] },
    femoral_v: { name: "Femoral vein", hint: "Beside the femoral artery at the groin", notes: [
      ["Path", "The popliteal vein renamed at the adductor hiatus, up the adductor canal behind the artery and through the femoral triangle on its inner side, becoming the external iliac vein under the inguinal ligament. It receives the deep femoral and great saphenous veins."],
      ["Drains", "The whole leg."],
      ["When it goes wrong", "A deep vein thrombosis that reaches it is the kind most likely to travel to the lungs. Used for central lines in emergencies, just inside the femoral pulse."],
      ["Word by word", "Femoral: thigh."]
    ] },
    deep_femoral_v: { name: "Deep femoral vein", hint: "Profunda femoris vein", also: ["Profunda femoris vein"], notes: [
      ["Path", "The perforating and circumflex veins of the thigh, into the femoral vein just below the groin."],
      ["Drains", "The deep thigh."],
      ["Word by word", "Femoral: thigh."]
    ] },
    great_saphenous: { name: "Great saphenous vein", hint: "Up the inner leg, and the longest vein in the body", also: ["Long saphenous vein"], notes: [
      ["Path", "The inner end of the dorsal venous arch of the foot, in front of the inner ankle bone, up the inner leg a hand’s breadth behind the kneecap and up the inner thigh, through the saphenous opening in the fascia to the femoral vein 4 cm below the inguinal ligament."],
      ["Drains", "The skin of the inner leg and thigh, the lower abdomen and the genitals (through its tributaries at the groin)."],
      ["When it goes wrong", "The longest vein in the body, taken for heart bypass grafts. Failing valves in it cause varicose veins. At the ankle it can be opened for emergency access; the saphenous nerve runs beside it."],
      ["Word by word", "Saphenous: of the leg’s long surface vein."]
    ] },
    circumflex_femoral_v: { name: "Circumflex femoral veins", hint: "Around the top of the thigh bone", notes: [
      ["Path", "Round the neck of the femur with the arteries, into the deep femoral or femoral vein."],
      ["Drains", "The hip region."],
      ["Word by word", "Circumflex: bending around. Femoral: thigh."]
    ] },
    external_pudendal_v: { name: "External pudendal veins", hint: "Into the great saphenous", notes: [
      ["Path", "The genitals and groin, into the great saphenous vein near its end."],
      ["Drains", "The skin of the genitals and the lower abdomen."],
      ["Word by word", "External: outer. Pudendal: genital."]
    ] },
    superficial_epigastric_v: { name: "Superficial epigastric vein", hint: "Lower belly skin, into the great saphenous", notes: [
      ["Path", "The lower abdominal wall, into the great saphenous vein at the saphenous opening."],
      ["Drains", "The skin of the lower abdomen; links to the chest veins and, through the navel, to the portal system."],
      ["Word by word", "Superficial: near the surface. Epigastric: above the stomach."]
    ] },
    perforating_v: { name: "Perforating veins", hint: "Link the superficial veins to the deep ones", notes: [
      ["Path", "Short veins passing through the deep fascia from the superficial veins (great and small saphenous systems) to the deep veins, with valves that only allow flow inward."],
      ["Drains", "Blood from the superficial veins into the deep veins."],
      ["When it goes wrong", "Leaky perforators push blood outward and make varicose veins and leg ulcers."],
      ["Word by word", "Perforating: piercing."]
    ] },
    popliteal_a: { name: "Popliteal artery", hint: "Behind the knee", notes: [
      ["Path", "The femoral artery renamed at the adductor hiatus, straight down the back of the knee as the deepest structure in the popliteal fossa (artery, vein, nerve from deep to superficial), splitting at the lower edge of the popliteus into the anterior and posterior tibial arteries."],
      ["Feeds", "The knee joint (five genicular arteries) and the calf muscles (sural arteries)."],
      ["When it goes wrong", "Its pulse is hard to feel. Aneurysms here are more common than anywhere else in the limbs and can clot, cutting off blood to the lower leg. Torn in knee dislocations."],
      ["Word by word", "Popliteal: back of the knee."]
    ] },
    genicular_a: { name: "Genicular arteries", hint: "The network around the knee", notes: [
      ["Path", "The popliteal artery: superior and inferior pairs (medial and lateral) winding around the knee, and the middle one into the joint; they meet in a network over the kneecap (patellar anastomosis), with the descending genicular artery from the femoral."],
      ["Feeds", "The knee joint, the cruciate ligaments (middle genicular) and the kneecap; a bypass around the popliteal artery when the knee is bent."],
      ["Word by word", "Genicular: of the knee."]
    ] },
    anterior_tibial: { name: "Anterior tibial artery", hint: "Down the front of the shin", notes: [
      ["Path", "The popliteal artery’s smaller end branch, forward through a gap at the top of the interosseous membrane, down its front between tibialis anterior and extensor hallucis longus, over the ankle to become the dorsalis pedis."],
      ["Feeds", "The front of the shin (the extensor compartment) and the ankle."],
      ["When it goes wrong", "Its compartment (the front of the shin) is the one most often affected by compartment syndrome after a shin fracture. The early sign is severe pain, worse when the toes are stretched; the pulse is usually still felt."],
      ["Word by word", "Anterior: front. Tibial: tibia-side."]
    ] },
    post_tibial: { name: "Posterior tibial artery", hint: "Behind the inner ankle", notes: [
      ["Path", "The popliteal artery’s larger end branch, down the back of the calf under the soleus with the tibial nerve, behind the inner ankle bone between the flexor tendons (the nerve just behind it), splitting under the flexor retinaculum into the medial and lateral plantar arteries."],
      ["Feeds", "The back of the calf (and, by the fibular artery, the outer calf), the heel (calcaneal branches) and the sole."],
      ["When it goes wrong", "Felt halfway between the inner ankle bone and the Achilles tendon; one of the two foot pulses checked in people with diabetes and in smokers."],
      ["Word by word", "Posterior: back. Tibial: tibia-side."]
    ] },
    fibular_a: { name: "Fibular artery", hint: "Down the outer calf beside the fibula", also: ["Peroneal artery"], notes: [
      ["Path", "The posterior tibial artery just below the knee, down the back of the calf close to the fibula under the flexor hallucis longus, ending in calcaneal branches to the outer heel."],
      ["Feeds", "The outer calf (fibular muscles, through the septum), the fibula and the outer heel; a perforating branch feeds the front of the ankle."],
      ["When it goes wrong", "Often the last artery left open in the leg of a person with diabetes; the fibula flap for jaw reconstruction is lifted on it."],
      ["Word by word", "Fibular: fibula-side."]
    ] },
    dorsalis_pedis: { name: "Dorsalis pedis artery", hint: "The pulse on top of the foot", also: ["Dorsal pedal artery", "Dorsal artery of the foot"], notes: [
      ["Path", "The anterior tibial artery renamed at the ankle, over the top of the foot just outside the extensor hallucis longus tendon, between the first two metatarsals (deep plantar artery) to complete the plantar arch."],
      ["Feeds", "The top of the foot (lateral tarsal and arcuate arteries, dorsal metatarsal and dorsal digital arteries) and the plantar arch."],
      ["When it goes wrong", "The other foot pulse, felt on top of the foot beside the big-toe tendon; in some healthy people it cannot be felt at all."],
      ["Word by word", "Dorsalis: back-side. Pedis: of the foot."]
    ] },
    plantar: { name: "Plantar arteries", hint: "The sole of the foot", notes: [
      ["Path", "The posterior tibial artery splitting under the flexor retinaculum behind the inner ankle: the medial plantar artery along the inner sole, the lateral plantar artery across to the outer side then curving back inward as the plantar arch, joined by the deep plantar artery from the top of the foot."],
      ["Feeds", "The sole and the toes: the plantar arch gives plantar metatarsal arteries that split into the digital arteries of the toes."],
      ["When it goes wrong", "The sole is fed from the posterior tibial artery, so when that artery is blocked (as often in diabetes), ulcers on the sole heal poorly."],
      ["Word by word", "Plantar: sole-side."]
    ] },
    popliteal_v: { name: "Popliteal vein", hint: "Behind the knee, beside the artery", notes: [
      ["Path", "The anterior and posterior tibial veins joining at the lower edge of the popliteus, up through the fossa between the artery (deep) and the tibial nerve (superficial), becoming the femoral vein at the adductor hiatus. It receives the small saphenous vein."],
      ["Drains", "The whole leg below the knee."],
      ["When it goes wrong", "One of the deep veins checked by ultrasound for a clot (deep vein thrombosis); a Baker’s cyst can press on it."],
      ["Word by word", "Popliteal: back of the knee."]
    ] },
    small_saphenous: { name: "Small saphenous vein", hint: "Up the back of the calf into the popliteal vein", also: ["Short saphenous vein"], notes: [
      ["Path", "The outer end of the dorsal venous arch, behind the outer ankle bone, up the midline of the calf with the sural nerve, piercing the fascia to end in the popliteal vein behind the knee."],
      ["Drains", "The skin of the outer foot and the back of the calf."],
      ["When it goes wrong", "Its failing valves cause varicose veins on the back of the calf; the sural nerve beside it is at risk when the vein is stripped."],
      ["Word by word", "Saphenous: of the leg’s long surface vein."]
    ] },
    deep_leg_v: { name: "Deep veins of the leg", hint: "Beside the arteries of the lower leg, where clots often start", notes: [
      ["Path", "Pairs of veins alongside the anterior tibial, posterior tibial and fibular arteries, from the foot up to join into the popliteal vein; valved, and squeezed empty by the calf muscle pump with each step."],
      ["Drains", "The deep calf and the foot."],
      ["When it goes wrong", "Where deep vein thrombosis usually starts (in the calf, after immobility, surgery, long flights or with birth control pills); clots that grow up past the knee can travel to the lungs."]
    ] },
    genicular_v: { name: "Genicular veins", hint: "Around the knee", notes: [
      ["Path", "Round the knee with the genicular arteries, into the popliteal vein."],
      ["Drains", "The knee joint."],
      ["Word by word", "Genicular: of the knee."]
    ] },
    dorsal_venous_arch: { name: "Dorsal venous arch of the foot", hint: "Where the great and small saphenous veins begin", notes: [
      ["Path", "The dorsal digital and metatarsal veins of the toes joining in an arch over the metatarsals on top of the foot; its inner end becomes the great saphenous vein, its outer end the small saphenous."],
      ["Drains", "The toes and the top of the foot."],
      ["When it goes wrong", "Visible on the top of the foot and used for IV lines when arm veins fail."],
      ["Word by word", "Dorsal: back-side. Venous: of veins."]
    ] },
    plantar_v: { name: "Plantar veins", hint: "The sole’s pump, squeezed with each step", notes: [
      ["Path", "The plantar digital and metatarsal veins into a deep plantar arch, then medial and lateral plantar veins behind the inner ankle into the posterior tibial veins."],
      ["Drains", "The sole."],
      ["When it goes wrong", "The plantar venous plexus is a pump: squeezed with every step, it pushes blood up the leg, one reason walking helps prevent deep vein thrombosis."],
      ["Word by word", "Plantar: sole-side."]
    ] },
    pap_ant_rv: { name: "Anterior papillary muscle of the right ventricle", hint: "On the front wall of the right ventricle", about: "The largest of the right ventricle’s three papillary muscles. Its cords hold two flaps of the tricuspid valve.", notes: [
      ["Where it is", "From the front wall of the right ventricle; the largest of the three."],
      ["What it does", "Cords to the anterior and inferior leaflets of the tricuspid valve."],
      ["Word by word", "Anterior: front. Papillary: nipple-shaped. Ventricle: chamber."]
    ] },
    pap_inf_rv: { name: "Inferior papillary muscle of the right ventricle", hint: "On the floor of the right ventricle", about: "Its cords hold two flaps of the tricuspid valve.", notes: [
      ["Where it is", "From the floor of the right ventricle."],
      ["What it does", "Cords to the inferior and septal leaflets of the tricuspid valve."],
      ["Word by word", "Inferior: lower. Papillary: nipple-shaped. Ventricle: chamber."]
    ] },
    pap_sept_rv: { name: "Septal papillary muscle of the right ventricle", hint: "On the wall between the ventricles", about: "A small one near the way out to the lungs. Its cords hold two flaps of the tricuspid valve.", notes: [
      ["Where it is", "A small one from the septum, near the outflow to the pulmonary trunk."],
      ["What it does", "Cords to the septal and anterior leaflets of the tricuspid valve."],
      ["Word by word", "Septal: dividing wall. Papillary: nipple-shaped. Ventricle: chamber."]
    ] },
    pap_inf_lv: { name: "Inferior papillary muscle of the left ventricle", hint: "On the lower wall of the left ventricle", about: "One of the left ventricle’s two big papillary muscles. Its cords hold both flaps of the mitral valve. The other muscle isn’t in this model.", notes: [
      ["Where it is", "One of the left ventricle’s two big papillary muscles (the anterior one is not in this model)."],
      ["What it does", "Cords to both mitral leaflets."],
      ["When it goes wrong", "It has a single blood supply, from the right coronary artery in most people, so an inferior heart attack can rupture it."],
      ["Word by word", "Inferior: lower. Papillary: nipple-shaped. Ventricle: chamber."]
    ] },
    leaflet_lc: { name: "Left coronary leaflet of the aortic valve", hint: "The left flap", about: "One of the aortic valve’s three flaps. The left coronary artery starts just above it.", notes: [
      ["Between", "Left ventricle and aorta; the left leaflet."],
      ["How it works", "Its pocket (sinus) is where the left coronary artery begins."],
      ["Word by word", "Coronary: crown."]
    ] },
    leaflet_rc: { name: "Right coronary leaflet of the aortic valve", hint: "The front flap", about: "One of the aortic valve’s three flaps. The right coronary artery starts just above it.", notes: [
      ["Between", "Left ventricle and aorta; the front leaflet."],
      ["How it works", "Its pocket is where the right coronary artery begins."],
      ["Word by word", "Coronary: crown."]
    ] },
    leaflet_nc: { name: "Non-coronary leaflet of the aortic valve", hint: "The back flap", about: "One of the aortic valve’s three flaps, and the only one with no coronary artery above it.", notes: [
      ["Between", "Left ventricle and aorta; the back leaflet, with no coronary artery above it."],
      ["How it works", "Sits against the atrial septum, close to the atrioventricular node and bundle."],
      ["Word by word", "Non: not. Coronary: crown."]
    ] },
    pv_ant: { name: "Anterior leaflet of the pulmonary valve", hint: "The front flap", about: "One of the pulmonary valve’s three flaps.", notes: [
      ["Word by word", "Anterior: front. Semilunar: crescent. Pulmonary: lung."]
    ] },
    pv_left: { name: "Left leaflet of the pulmonary valve", hint: "The left flap", about: "One of the pulmonary valve’s three flaps.", notes: [
      ["Word by word", "Semilunar: crescent. Pulmonary: lung."]
    ] },
    pv_right: { name: "Right leaflet of the pulmonary valve", hint: "The right flap", about: "One of the pulmonary valve’s three flaps.", notes: [
      ["Word by word", "Semilunar: crescent. Pulmonary: lung."]
    ] },
    tri_septal: { name: "Septal leaflet of the tricuspid valve", hint: "The flap beside the wall between the ventricles", about: "One of the tricuspid valve’s three flaps.", notes: [
      ["Between", "Right atrium and ventricle; the leaflet against the septum."],
      ["How it works", "The heart’s conducting bundle (bundle of His) passes close to its attachment."],
      ["Word by word", "Septal: dividing wall. Tricuspid: three-pointed."]
    ] },
    tri_inf: { name: "Inferior leaflet of the tricuspid valve", hint: "The lower, back flap", about: "One of the tricuspid valve’s three flaps. It’s also called the posterior leaflet.", also: ["Posterior leaflet of the tricuspid valve"], notes: [
      ["Between", "Right atrium and ventricle; the lower, back leaflet (inferior or posterior leaflet)."],
      ["How it works", "Held mainly by cords from the inferior papillary muscle."],
      ["Word by word", "Inferior: lower. Tricuspid: three-pointed."]
    ] },
    mitral_post: { name: "Posterior leaflet of the mitral valve", hint: "The smaller, back flap", about: "The one that’s in this model. The front flap is larger.", also: ["Posterior mitral leaflet"], notes: [
      ["Between", "Left atrium and ventricle; the smaller, back leaflet, in three scallops."],
      ["How it works", "The leaflet that most often prolapses."],
      ["Word by word", "Posterior: back. Mitral: miter-shaped (a bishop’s hat)."]
    ] },
    lca_main: { name: "Left coronary artery", hint: "The short stem, before it splits", about: "Usually less than an inch long. It splits into the anterior interventricular artery and the circumflex artery.", also: ["Left main coronary artery", "Left main stem"], notes: [
      ["Path", "The left coronary sinus of the aorta; 1–2 cm long, behind the pulmonary trunk."],
      ["Feeds", "Splits into the anterior interventricular (LAD) and circumflex arteries."],
      ["Word by word", "Coronary: crown."]
    ] },
    lad: { name: "Anterior interventricular artery", hint: "Often called the LAD, for left anterior descending", about: "It runs down the front of the heart between the two ventricles. It’s the artery most often blocked in a heart attack.", also: ["LAD", "Left anterior descending artery", "Left anterior descending"], notes: [
      ["Path", "The left main stem, down the front groove between the ventricles to the apex."],
      ["Feeds", "The front wall of the left ventricle and the front two-thirds of the septum (septal branches), including the right bundle branch."],
      ["When it goes wrong", "The artery most often blocked in heart attacks; a block near its start is “the widow-maker”. The front wall dies, and heart block can follow."],
      ["Word by word", "Anterior: front. Interventricular: between the ventricles."]
    ] },
    cx: { name: "Circumflex artery", hint: "Wraps around the left side of the heart", about: "It runs in the groove between the left atrium and left ventricle, and feeds the side and back of the left ventricle.", also: ["Circumflex", "Left circumflex artery", "LCX"], notes: [
      ["Path", "The left main stem, around the left side in the groove between atrium and ventricle."],
      ["Feeds", "The side and back of the left ventricle, and the left atrium. In about one person in ten it also gives the posterior interventricular artery, feeding the back of the septum and the atrioventricular node (left-dominant)."],
      ["Word by word", "Circumflex: bending around."]
    ] },
    great_cardiac_v: { name: "Great cardiac vein", hint: "Up the front, then around the left side", about: "It climbs from the tip of the heart beside the anterior interventricular artery, then becomes the coronary sinus.", notes: [
      ["Path", "Starts at the apex and climbs beside the anterior interventricular artery (LAD), then turns around the left in the atrioventricular groove to become the coronary sinus."],
      ["Drains", "The front of both ventricles and the septum."],
      ["Word by word", "Cardiac: of the heart."]
    ] },
    middle_cardiac_v: { name: "Middle cardiac vein", hint: "In the back groove between the ventricles", about: "It drains the back of both ventricles into the coronary sinus.", notes: [
      ["Path", "Up the back groove between the ventricles beside the posterior interventricular artery, into the coronary sinus."],
      ["Drains", "The back of both ventricles."],
      ["Word by word", "Cardiac: of the heart."]
    ] },
    inf_lv_v: { name: "Inferior vein of the left ventricle", hint: "Up the back of the left ventricle", about: "It drains the underside of the left ventricle into the coronary sinus.", also: ["Posterior vein of the left ventricle"], notes: [
      ["Path", "Up the back of the left ventricle into the coronary sinus."],
      ["Drains", "The underside of the left ventricle."],
      ["Word by word", "Inferior: lower. Ventricle: chamber."]
    ] },
    pulm_artery: { name: "Pulmonary artery", hint: "One to each lung", about: "The right one is longer, because it has to pass behind the aorta.", notes: [
      ["Path", "The split of the pulmonary trunk; the right one is longer, passing behind the ascending aorta and the superior vena cava."],
      ["Feeds", "One whole lung each."],
      ["Word by word", "Pulmonary: lung."]
    ] },
    lobar_pa: { name: "Lobar arteries of the right lung", hint: "One for each lobe of the right lung", about: "The right lung has three lobes, and each gets its own artery. The ones for the left lung are drawn with its smaller branches.", notes: [
      ["Path", "The right pulmonary artery, one to each of the right lung’s three lobes."],
      ["Feeds", "The superior, middle and inferior lobes of the right lung (the left lung’s two lobar arteries are drawn with its segmental arteries)."],
      ["Word by word", "Lobar: of a lobe."]
    ] },
    segmental_pa: { name: "Segmental pulmonary arteries", hint: "The small arteries inside the lungs", about: "They keep splitting, down to the tiny air sacs where blood picks up oxygen.", notes: [
      ["Path", "The lobar arteries, one for each bronchopulmonary segment, running with its bronchus."],
      ["Feeds", "The bronchopulmonary segments: ten in the right lung, eight to ten in the left."],
      ["Word by word", "Pulmonary: lung."]
    ] },
    sup_pv: { name: "Superior pulmonary vein", hint: "From the top of each lung", about: "It drains the upper lobe, and on the right the middle lobe too, into the left atrium.", notes: [
      ["Path", "From the upper lobe (and on the right, the middle lobe) into the top of the left atrium."],
      ["Drains", "The upper lobe of each lung, and the middle lobe of the right lung."],
      ["Word by word", "Superior: upper. Pulmonary: lung."]
    ] },
    inf_pv: { name: "Inferior pulmonary vein", hint: "From the bottom of each lung", about: "It drains the lower lobe into the left atrium.", notes: [
      ["Path", "From the lower lobe into the lower back of the left atrium."],
      ["Drains", "The lower lobe of each lung."],
      ["Word by word", "Inferior: lower. Pulmonary: lung."]
    ] },
    segmental_pv: { name: "Branches of the pulmonary veins", hint: "The small veins inside the lungs", about: "They join up into the superior and inferior pulmonary veins.", also: ["Segmental pulmonary veins"], notes: [
      ["Path", "Between the segments, not with the bronchi, joining into the superior and inferior pulmonary veins."],
      ["Drains", "The segments of each lung."],
      ["Word by word", "Pulmonary: lung."]
    ] },
    thyrocervical_trunk: { name: "Thyrocervical trunk", hint: "Short stem off the subclavian", notes: [
      ["Path", "The subclavian artery, beside the vertebral artery."],
      ["Feeds", "Splits at once into the inferior thyroid, transverse cervical and suprascapular arteries."],
      ["Word by word", "Thyrocervical: thyroid + neck. Trunk: main stem."]
    ] },
    inferior_thyroid: { name: "Inferior thyroid artery", hint: "Thyroid and parathyroids", notes: [
      ["Path", "The thyrocervical trunk, curving up and in behind the carotid sheath."],
      ["Feeds", "The lower thyroid, the parathyroids, the larynx and the esophagus."],
      ["When it goes wrong", "The recurrent laryngeal nerve winds among its branches: a hazard in thyroid surgery."],
      ["Word by word", "Inferior: lower."]
    ] },
    transverse_cervical: { name: "Transverse cervical artery", hint: "Across the neck to the trapezius", notes: [
      ["Path", "The thyrocervical trunk, across the base of the neck in front of the scalene muscles and the brachial plexus."],
      ["Feeds", "The trapezius (superficial branch) and the muscles along the inner edge of the shoulder blade (deep branch)."],
      ["Word by word", "Transverse: crosswise. Cervical: neck."]
    ] },
    facial_a_trunk: { name: "Facial artery", hint: "Felt on the jaw in front of the masseter", notes: [
      ["Path", "The external carotid, hooking over the lower jaw in front of the masseter."],
      ["Feeds", "The face, by its labial, lateral nasal and angular branches."],
      ["Word by word", "Facial: of the face."]
    ] },
    labial_a: { name: "Labial arteries", hint: "The lips", notes: [
      ["Path", "The facial artery at the corners of the mouth, one artery into each lip."],
      ["Feeds", "The lips; the arteries of the two sides join in the midline, so a cut lip bleeds from both sides of the cut."],
      ["Word by word", "Labial: lip."]
    ] },
    angular_a: { name: "Angular artery", hint: "End of the facial artery, by the nose and eye", notes: [
      ["Path", "The end of the facial artery, up beside the nose."],
      ["Feeds", "The side of the nose and the inner corner of the eye, where it links to the ophthalmic artery."],
      ["Word by word", "Angular: of a corner, angle."]
    ] },
    submental_a: { name: "Submental artery", hint: "Under the chin", notes: [
      ["Path", "The facial artery under the jaw, forward along the mylohyoid."],
      ["Feeds", "The floor of the mouth and the chin."],
      ["Word by word", "Submental: below the chin."]
    ] },
    stemporal_trunk: { name: "Superficial temporal artery", hint: "Over the temple; felt in front of the ear", notes: [
      ["Path", "The external carotid in the parotid, up in front of the ear."],
      ["Feeds", "The scalp of the temple."],
      ["Word by word", "Superficial: near the surface. Temporal: temple."]
    ] },
    frontal_branch: { name: "Frontal branch of the superficial temporal artery", hint: "Forehead", notes: [
      ["Path", "The superficial temporal artery above the ear, forward over the forehead."],
      ["Feeds", "The forehead and front of the scalp; the winding artery often visible on the temple."],
      ["Word by word", "Frontal: forehead. Superficial: near the surface. Temporal: temple."]
    ] },
    transverse_facial: { name: "Transverse facial artery", hint: "Across the cheek, below the cheekbone", notes: [
      ["Path", "The superficial temporal artery in the parotid, forward across the cheek between the cheekbone and the parotid duct."],
      ["Feeds", "The parotid gland, the masseter and the skin of the cheek."],
      ["Word by word", "Transverse: crosswise. Facial: of the face."]
    ] },
    maxillary_trunk: { name: "Maxillary artery", hint: "Behind the jaw joint, into the deep face", notes: [
      ["Path", "The external carotid behind the jaw, between the neck of the jaw and the sphenomandibular ligament."],
      ["Feeds", "Runs through the infratemporal fossa into the pterygopalatine fossa, giving off all the deep-face branches on the way."],
      ["Word by word", "Maxillary: of the maxilla."]
    ] },
    inferior_alveolar: { name: "Inferior alveolar artery", hint: "Through the jaw to the lower teeth and chin", notes: [
      ["Path", "The maxillary artery, down into the mandibular foramen with the inferior alveolar nerve."],
      ["Feeds", "The lower teeth and jaw, out at the chin as the mental branch; its mylohyoid branch feeds the mylohyoid, the muscle of the floor of the mouth."],
      ["Word by word", "Inferior: lower. Alveolar: of the tooth sockets."]
    ] },
    deep_temporal: { name: "Deep temporal arteries", hint: "The temporalis muscle", notes: [
      ["Path", "The maxillary artery, up on the skull under the temporalis."],
      ["Feeds", "The temporalis muscle."],
      ["Word by word", "Temporal: temple."]
    ] },
    buccal_a: { name: "Buccal artery", hint: "The cheek", notes: [
      ["Path", "The maxillary artery, forward onto the buccinator."],
      ["Feeds", "The buccinator and the skin and lining of the cheek."],
      ["Word by word", "Buccal: cheek."]
    ] },
    post_sup_alveolar: { name: "Posterior superior alveolar artery", hint: "Upper back teeth", notes: [
      ["Path", "The maxillary artery, down the back of the upper jaw."],
      ["Feeds", "The upper molars and premolars, their gums and the maxillary sinus."],
      ["Word by word", "Posterior: back. Superior: upper. Alveolar: of the tooth sockets."]
    ] },
    infraorbital: { name: "Infraorbital artery", hint: "Cheek and upper front teeth", notes: [
      ["Path", "The maxillary artery, through the floor of the eye socket and out below the eye."],
      ["Feeds", "The upper front teeth, the lower eyelid, the side of the nose and the upper lip."],
      ["Word by word", "Infra: below. Orbital: eye-socket."]
    ] },
    palatine_a: { name: "Palatine arteries", hint: "The roof of the mouth", notes: [
      ["Path", "The maxillary artery in the pterygopalatine fossa, down the palatine canal."],
      ["Feeds", "The hard palate (greater palatine artery) and the soft palate (lesser palatine arteries)."],
      ["When it goes wrong", "The greater palatine artery must be avoided when tissue is taken from the palate for a gum graft."],
      ["Word by word", "Palatine: palate."]
    ] },
    sphenopalatine: { name: "Sphenopalatine artery", hint: "The nose; the nosebleed artery", notes: [
      ["Path", "The end of the maxillary artery, through the sphenopalatine foramen into the back of the nose."],
      ["Feeds", "The lining of the nose: the side wall (posterior lateral nasal branches) and the septum (posterior septal branches)."],
      ["When it goes wrong", "Most nosebleeds from the back of the nose come from it; when pressure fails to stop one, the artery is tied off or blocked through a catheter (embolized)."],
      ["Word by word", "Sphenopalatine: sphenoid + palatine."]
    ] },
    pterygoid_canal_a: { name: "Artery of the pterygoid canal", hint: "A tiny branch to the top of the throat", notes: [
      ["Path", "The maxillary artery in the pterygopalatine fossa, back through the pterygoid canal."],
      ["Feeds", "The top of the pharynx, the auditory tube and the tympanic cavity."],
      ["Word by word", "Pterygoid: wing-shaped. Canal: tunnel."]
    ] },
    ophthalmic_trunk: { name: "Ophthalmic artery", hint: "First branch of the internal carotid, into the eye socket", notes: [
      ["Path", "The internal carotid, through the optic canal."],
      ["Feeds", "Everything in the eye socket, and the forehead."],
      ["Word by word", "Ophthalmic: eye."]
    ] },
    central_retinal: { name: "Central retinal artery", hint: "The retina’s only supply", notes: [
      ["Path", "The ophthalmic artery, into the optic nerve and along its center to the back of the eyeball."],
      ["Feeds", "The inner layers of the retina; the only blood supply they have."],
      ["When it goes wrong", "A clot in it causes sudden, painless blindness in one eye. Its branches are the arteries seen with an ophthalmoscope."],
      ["Word by word", "Retinal: of the retina."]
    ] },
    ciliary_a: { name: "Ciliary arteries", hint: "The eyeball’s wall", notes: [
      ["Path", "The ophthalmic artery, piercing the back of the eyeball around the optic nerve."],
      ["Feeds", "The choroid, the outer retina, the ciliary body and the iris."],
      ["Word by word", "Ciliary: eyelash-like."]
    ] },
    lacrimal_a: { name: "Lacrimal artery", hint: "The tear gland", notes: [
      ["Path", "The ophthalmic artery, along the outer wall of the eye socket."],
      ["Feeds", "The tear gland, the outer eyelids and the conjunctiva."],
      ["Word by word", "Lacrimal: of tears."]
    ] },
    ethmoidal_a: { name: "Ethmoidal arteries", hint: "Roof of the nose", notes: [
      ["Path", "The ophthalmic artery, through the anterior and posterior ethmoidal canals in the inner wall of the eye socket."],
      ["Feeds", "The ethmoid air cells, the roof and septum of the nose, and the dura of the front of the skull."],
      ["When it goes wrong", "The anterior ethmoidal artery helps feed the front of the septum, where most ordinary nosebleeds start."],
      ["Word by word", "Ethmoidal: of the ethmoid."]
    ] },
    supraorbital_a: { name: "Supraorbital artery", hint: "Forehead, out over the eye socket", notes: [
      ["Path", "The ophthalmic artery, out through the notch at the top of the eye socket."],
      ["Feeds", "The forehead and the front of the scalp."],
      ["Word by word", "Supra: above. Orbital: eye-socket."]
    ] },
    supratrochlear_a: { name: "Supratrochlear artery", hint: "Forehead, near the midline", notes: [
      ["Path", "The ophthalmic artery, out at the inner top corner of the eye socket."],
      ["Feeds", "The middle of the forehead."],
      ["Word by word", "Supratrochlear: above the trochlea."]
    ] },
    facial_v_trunk: { name: "Facial vein", hint: "Follows the facial artery, with no valves", notes: [
      ["Path", "The angular vein, down the face behind the facial artery, into the internal jugular vein."],
      ["Drains", "The face."],
      ["Word by word", "Facial: of the face."]
    ] },
    angular_v: { name: "Angular vein", hint: "Inner corner of the eye; links to the cavernous sinus", notes: [
      ["Path", "The supratrochlear and supraorbital veins joining at the inner corner of the eye; becomes the facial vein."],
      ["Drains", "The forehead and eyelids; it links to the superior ophthalmic vein and so to the cavernous sinus."],
      ["Word by word", "Angular: of a corner, angle."]
    ] },
    labial_v: { name: "Labial veins", hint: "The lips", notes: [
      ["Path", "The lips, into the facial vein."],
      ["Drains", "The lips."],
      ["Word by word", "Labial: lip."]
    ] },
    submental_v: { name: "Submental vein", hint: "Under the chin", notes: [
      ["Path", "Under the chin, into the facial vein."],
      ["Drains", "The chin and the floor of the mouth."],
      ["Word by word", "Submental: below the chin."]
    ] },
    aca_trunk: { name: "Anterior cerebral artery", hint: "Forward and up between the hemispheres", notes: [
      ["Path", "The internal carotid, forward over the optic nerve to the midline."],
      ["Feeds", "The front of the brain’s inner surface."],
      ["Word by word", "Anterior: front. Cerebral: brain."]
    ] },
    pericallosal: { name: "Pericallosal artery", hint: "Along the top of the corpus callosum", notes: [
      ["Path", "The anterior cerebral artery, running back along the top of the corpus callosum."],
      ["Feeds", "The corpus callosum and the inner surface of the parietal lobe."],
      ["Word by word", "Pericallosal: around the corpus callosum."]
    ] },
    callosomarginal: { name: "Callosomarginal artery", hint: "Inner surface of the frontal lobe", notes: [
      ["Path", "The anterior cerebral artery, up and back in the cingulate sulcus."],
      ["Feeds", "The inner frontal lobe and the paracentral lobule (the leg area)."],
      ["Word by word", "Callosomarginal: corpus callosum + margin."]
    ] },
    orbitofrontal_a: { name: "Orbitofrontal branches", hint: "Underside of the frontal lobe", notes: [
      ["Path", "The anterior cerebral artery near its start, forward under the frontal lobe."],
      ["Feeds", "The orbital surface of the frontal lobe."],
      ["Word by word", "Orbitofrontal: eye socket + frontal. Anterior: front. Cerebral: brain."]
    ] },
    mca_m1: { name: "Middle cerebral artery, M1 segment", hint: "The stem, out to the sylvian fissure", notes: [
      ["Path", "The internal carotid, sideways to the sylvian fissure; the M1 (sphenoidal) segment."],
      ["Feeds", "Gives off the lenticulostriate arteries; a block here causes the largest middle cerebral artery strokes."],
      ["Word by word", "Cerebral: brain."]
    ] },
    mca_m2: { name: "Middle cerebral artery, M2 segment", hint: "Insular branches, deep in the sylvian fissure", notes: [
      ["Path", "The M1 trunk splitting in the sylvian fissure and running over the insula; the M2 (insular) segment."],
      ["Feeds", "The insula."],
      ["Word by word", "Cerebral: brain."]
    ] },
    mca_m3: { name: "Middle cerebral artery, M3 segment", hint: "Out of the fissure onto the surface", notes: [
      ["Path", "The M2 branches turning out through the lips of the sylvian fissure; the M3 (opercular) segment."],
      ["Feeds", "The opercula, the parts of the lobes covering the insula."],
      ["Word by word", "Cerebral: brain."]
    ] },
    mca_cortical: { name: "Cortical branches of the middle cerebral artery", hint: "Frontal, parietal and temporal", notes: [
      ["Path", "The M3 segments, spreading over the side of the hemisphere (M4)."],
      ["Feeds", "The frontal (prefrontal, precentral, central), parietal (postcentral, posterior parietal, angular) and temporal (anterior, middle, posterior temporal, temporo-occipital) cortex."],
      ["Word by word", "Cortical: of the cortex (outer layer). Cerebral: brain."]
    ] },
    striate: { name: "Lenticulostriate arteries", hint: "Tiny deep branches; the ones that bleed in high blood pressure", notes: [
      ["Path", "The M1 segment, straight up through the anterior perforated substance."],
      ["Feeds", "The internal capsule, putamen and caudate."],
      ["When it goes wrong", "They can burst in high blood pressure (a deep brain hemorrhage) or block in lacunar strokes (pure motor weakness)."],
      ["Word by word", "Lateral: to the side. Striate: striped."]
    ] },
    pca_trunk: { name: "Posterior cerebral artery", hint: "Around the midbrain to the back of the brain", notes: [
      ["Path", "The basilar artery’s split, around the midbrain."],
      ["Feeds", "The midbrain, thalamus and the underside of the temporal lobe."],
      ["Word by word", "Posterior: back. Cerebral: brain."]
    ] },
    pca_branches: { name: "Occipital branches of the posterior cerebral artery", hint: "The visual cortex", notes: [
      ["Path", "The posterior cerebral artery under the occipital lobe."],
      ["Feeds", "The visual cortex (calcarine branch of the medial occipital artery) and the back of the parietal lobe."],
      ["Word by word", "Occipital: back of the head. Posterior: back. Cerebral: brain."]
    ] },
    sca: { name: "Superior cerebellar artery", hint: "Top of the cerebellum", also: ["SCA"], notes: [
      ["Path", "The top of the basilar artery, just below the posterior cerebral, back around the midbrain."],
      ["Feeds", "The top of the cerebellum and the upper pons; often the vessel pressing the trigeminal nerve in trigeminal neuralgia."],
      ["Word by word", "Superior: upper. Cerebellar: little brain."]
    ] },
    aica: { name: "Anterior inferior cerebellar artery", hint: "AICA; front underside of the cerebellum, inner ear", also: ["AICA"], notes: [
      ["Path", "The lower basilar artery, sideways around the pons toward the internal acoustic meatus."],
      ["Feeds", "The front underside of the cerebellum, the lower pons and, by the labyrinthine artery, the inner ear."],
      ["When it goes wrong", "A stroke in it can cause sudden deafness along with vertigo."],
      ["Word by word", "Anterior: front. Inferior: lower. Cerebellar: little brain."]
    ] },
    pica: { name: "Posterior inferior cerebellar artery", hint: "PICA; back of the cerebellum and the side of the medulla", also: ["PICA"], notes: [
      ["Path", "The vertebral artery just before it joins the basilar, winding around the medulla."],
      ["Feeds", "The back underside of the cerebellum and the side of the medulla."],
      ["When it goes wrong", "Lateral medullary (Wallenberg) syndrome: vertigo, hoarseness, trouble swallowing, Horner’s syndrome, and loss of pain and temperature sense in the same-side face and the opposite side of the body."],
      ["Word by word", "Posterior: back. Inferior: lower. Cerebellar: little brain."]
    ] },
    sss: { name: "Superior sagittal sinus", hint: "Along the top of the skull, front to back", notes: [
      ["Path", "The front of the skull, back along the top edge of the falx to the back of the skull (confluence of sinuses), usually turning into the right transverse sinus."],
      ["Drains", "The top of the brain and the cerebrospinal fluid (through arachnoid granulations)."],
      ["When it goes wrong", "Thrombosis here is the most common venous sinus clot."],
      ["Word by word", "Superior: upper. Sagittal: front-to-back. Sinus: hollow space."]
    ] },
    iss: { name: "Inferior sagittal sinus", hint: "Lower edge of the falx", notes: [
      ["Path", "The lower free edge of the falx, back to join the great cerebral vein and form the straight sinus."],
      ["Drains", "The inner surface of the hemispheres."],
      ["Word by word", "Inferior: lower. Sagittal: front-to-back. Sinus: hollow space."]
    ] },
    straight_sinus: { name: "Straight sinus", hint: "Joins the inferior sagittal to the back of the skull", notes: [
      ["Path", "The inferior sagittal sinus and the great cerebral vein of Galen, back along the join of falx and tentorium to the confluence of sinuses."],
      ["Drains", "The deep brain: the thalamus and basal ganglia."],
      ["Word by word", "Sinus: hollow space."]
    ] },
    transverse_sinus: { name: "Transverse sinus", hint: "Sideways along the back of the skull", notes: [
      ["Path", "The confluence at the back of the skull, sideways in a groove on the occipital bone along the edge of the tentorium."],
      ["Drains", "The sagittal and straight sinuses, and the back of the brain."],
      ["Word by word", "Transverse: crosswise. Sinus: hollow space."]
    ] },
    sigmoid_sinus: { name: "Sigmoid sinus", hint: "S-bend down to the internal jugular vein", notes: [
      ["Path", "The transverse sinus, curving down in an S-shaped groove on the inside of the mastoid part of the temporal bone to the jugular foramen, where it becomes the internal jugular vein."],
      ["Drains", "All the other sinuses on its side."],
      ["When it goes wrong", "A middle-ear infection can spread through the mastoid into it (sigmoid sinus thrombosis)."],
      ["Word by word", "Sigmoid: S-shaped. Sinus: hollow space."]
    ] },
    cavernous_sinus: { name: "Cavernous sinus", hint: "Beside the pituitary; the carotid and eye nerves run through it", notes: [
      ["Path", "Either side of the pituitary and the sphenoid body, draining back by the petrosal sinuses. The internal carotid and the abducens nerve run through it; nerves III, IV, V1 and V2 lie in its wall."],
      ["Drains", "The eye socket (ophthalmic veins), the face (via the angular vein) and the brain’s underside."],
      ["When it goes wrong", "Infection or clot here: a swollen, bulging eye with the eye muscles paralyzed. A carotid tear inside it makes a pulsing, red eye (carotid-cavernous fistula)."],
      ["Word by word", "Cavernous: full of hollows. Sinus: hollow space."]
    ] },
    intercavernous: { name: "Intercavernous sinuses", hint: "Link the two cavernous sinuses around the pituitary", notes: [
      ["Path", "Across the midline in front of and behind the pituitary stalk, joining the two cavernous sinuses into a ring."],
      ["Drains", "The pituitary."],
      ["When it goes wrong", "In the way during trans-sphenoidal pituitary surgery."],
      ["Word by word", "Intercavernous: between the cavernous sinuses. Sinuses: hollow spaces."]
    ] },
    petrosal_sinuses: { name: "Petrosal sinuses", hint: "Along the petrous bone", notes: [
      ["Path", "The back of the cavernous sinus, along the top (superior) and bottom (inferior) edges of the petrous temporal bone to the transverse and sigmoid sinuses and the jugular bulb."],
      ["Drains", "The cavernous sinus and the inner ear."],
      ["When it goes wrong", "Blood from the inferior petrosal sinuses is sampled to find a pituitary tumor that drives too much cortisol by making ACTH (Cushing’s disease)."],
      ["Word by word", "Petrosal: of the petrous (rocky) bone. Sinuses: hollow spaces."]
    ] },
    occipital_sinus: { name: "Occipital sinus", hint: "Small, at the back of the skull’s floor", notes: [
      ["Path", "The back of the foramen magnum, up the falx cerebelli to the confluence of sinuses."],
      ["Drains", "The back of the cerebellum and the vertebral venous plexus."],
      ["Word by word", "Occipital: back of the head. Sinus: hollow space."]
    ] },
    basilar_plexus: { name: "Basilar venous plexus", hint: "Network on the clivus", notes: [
      ["Path", "A network on the clivus (the slope behind the pituitary), linking the two inferior petrosal sinuses."],
      ["Drains", "The cavernous sinuses, down to the vertebral venous plexus."],
      ["Word by word", "Basilar: of the base (of the skull). Venous: of veins. Plexus: network."]
    ] },
    int_thoracic_trunk: { name: "Internal thoracic artery", hint: "Down the inside of the chest wall beside the sternum", also: ["Internal mammary artery"], notes: [
      ["Path", "The subclavian artery, down inside the front of the chest wall."],
      ["Feeds", "Anterior intercostal branches to the front rib spaces and the breast."],
      ["Word by word", "Internal: inner. Thoracic: chest."]
    ] },
    sup_epigastric_a: { name: "Superior epigastric artery", hint: "Into the rectus sheath", notes: [
      ["Path", "The internal thoracic artery at the sixth rib space, down into the rectus sheath."],
      ["Feeds", "The upper rectus abdominis, meeting the inferior epigastric artery around the navel."],
      ["Word by word", "Superior: upper. Epigastric: above the stomach."]
    ] },
    musculophrenic_a: { name: "Musculophrenic artery", hint: "Along the rib margin to the diaphragm", notes: [
      ["Path", "The internal thoracic artery, along the inside of the rib margin."],
      ["Feeds", "The lower rib spaces and the diaphragm."],
      ["Word by word", "Musculophrenic: muscle + diaphragm."]
    ] },
    azygos_v: { name: "Azygos vein", hint: "Up the right side of the spine into the SVC", notes: [
      ["Path", "The right ascending lumbar and subcostal veins, up through the diaphragm beside the aorta, arching into the back of the superior vena cava at T4."],
      ["Drains", "The right posterior intercostal veins, the hemiazygos veins, the esophagus and bronchi."],
      ["When it goes wrong", "Its arch is a landmark on chest X-rays; it swells when either vena cava is blocked."],
      ["Word by word", "Azygos: unpaired."]
    ] },
    hemiazygos_v: { name: "Hemiazygos vein", hint: "Left side, lower chest", notes: [
      ["Path", "The left ascending lumbar and subcostal veins, up the left of the spine, crossing behind the aorta at T9 to join the azygos."],
      ["Drains", "The lower left posterior intercostal veins."],
      ["Word by word", "Hemi: half. Azygos: unpaired."]
    ] },
    acc_hemiazygos_v: { name: "Accessory hemiazygos vein", hint: "Left side, upper chest", notes: [
      ["Path", "The upper left intercostal veins, down the left of the spine, crossing to the azygos at T7–T8."],
      ["Drains", "The fourth to eighth left intercostal spaces."],
      ["Word by word", "Accessory: extra, helping. Hemi: half. Azygos: unpaired."]
    ] },
    sup_intercostal_v: { name: "Superior intercostal vein", hint: "The top rib spaces", notes: [
      ["Path", "The second to fourth intercostal spaces; the right one into the azygos, the left one over the arch into the left brachiocephalic vein."],
      ["Drains", "The upper rib spaces."],
      ["Word by word", "Superior: upper. Intercostal: between the ribs."]
    ] },
    subcostal_v: { name: "Subcostal vein", hint: "Below the last rib", notes: [
      ["Path", "The space below the twelfth rib, into the azygos (right) or hemiazygos (left) vein."],
      ["Drains", "The lowest part of the chest wall."],
      ["Word by word", "Subcostal: below the ribs."]
    ] },
    asc_lumbar_v: { name: "Ascending lumbar vein", hint: "Links the lumbar veins to the azygos system", notes: [
      ["Path", "The common iliac vein, up the front of the lumbar transverse processes, becoming the azygos (right) and hemiazygos (left) veins."],
      ["Drains", "The lumbar veins; a long bypass route when the inferior vena cava is blocked."],
      ["Word by word", "Ascending: rising. Lumbar: lower back."]
    ] },
    celiac_trunk: { name: "Celiac trunk", hint: "Short, wide; first unpaired branch, at T12", also: ["Celiac artery", "Coeliac trunk"], notes: [
      ["Path", "The aorta at T12."],
      ["Feeds", "Splits into the left gastric, splenic and common hepatic arteries."],
      ["Word by word", "Coeliac: of the belly. Trunk: main stem."]
    ] },
    left_gastric: { name: "Left gastric artery", hint: "The stomach’s lesser curve", notes: [
      ["Path", "The celiac trunk, up to the gastresophageal junction, then along the lesser curve of the stomach."],
      ["Feeds", "The lower esophagus and the lesser curve of the stomach, meeting the right gastric artery."],
      ["Word by word", "Gastric: stomach."]
    ] },
    splenic_a: { name: "Splenic artery", hint: "Winds along the pancreas to the spleen", notes: [
      ["Path", "The celiac trunk, winding left along the top of the pancreas to the spleen."],
      ["Feeds", "The spleen, the body and tail of the pancreas, and the greater curve of the stomach (short gastric and left gastro-omental arteries)."],
      ["When it goes wrong", "The most winding artery in the body. Its aneurysms are the most common in the gut’s arteries and can rupture, especially in pregnancy."],
      ["Word by word", "Splenic: spleen."]
    ] },
    hepatic_a: { name: "Common and proper hepatic arteries", hint: "The liver", notes: [
      ["Path", "The celiac trunk, right along the top of the pancreas (common hepatic), then up in the free edge of the lesser omentum (proper hepatic) with the bile duct and portal vein, into the liver."],
      ["Feeds", "The liver (a quarter of its blood but about half its oxygen; the portal vein brings the rest), the gallbladder (cystic artery), the stomach (right gastric) and the duodenum and pancreas (gastroduodenal)."],
      ["When it goes wrong", "Clamped with the portal vein to control liver bleeding (the Pringle maneuver)."],
      ["Word by word", "Hepatic: liver."]
    ] },
    gastroduodenal: { name: "Gastroduodenal artery", hint: "Behind the duodenum; eroded by ulcers", notes: [
      ["Path", "The common hepatic artery, down behind the first part of the duodenum."],
      ["Feeds", "The duodenum and the head of the pancreas (superior pancreaticoduodenal) and the greater curve of the stomach (right gastro-omental)."],
      ["When it goes wrong", "A duodenal ulcer on the back wall can erode it: a torrential bleed."],
      ["Word by word", "Gastroduodenal: stomach + duodenum."]
    ] },
    sma_trunk: { name: "Superior mesenteric artery", hint: "At L1, fanning into the mesentery", notes: [
      ["Path", "The aorta at L1, fanning out in the mesentery."],
      ["Feeds", "Some 15 jejunal and ileal branches (not in this model), plus the ileocolic, right colic and middle colic arteries."],
      ["Word by word", "Superior: upper. Mesenteric: mesentery."]
    ] },
    ileocolic: { name: "Ileocolic artery", hint: "Cecum, appendix, end of the ileum", notes: [
      ["Path", "The lowest right branch of the superior mesenteric artery, down to the right iliac fossa."],
      ["Feeds", "The end of the ileum, the cecum, the appendix (appendicular artery) and the start of the ascending colon."],
      ["When it goes wrong", "The appendicular artery is tied off in an appendectomy. It is an end artery, so a swollen appendix can lose its blood supply, die and burst."],
      ["Word by word", "Ileocolic: ileum + colon."]
    ] },
    right_colic: { name: "Right colic artery", hint: "Ascending colon", notes: [
      ["Path", "The right side of the superior mesenteric artery (often from the ileocolic), across to the ascending colon."],
      ["Feeds", "The ascending colon."],
      ["Word by word", "Colic: colon."]
    ] },
    middle_colic: { name: "Middle colic artery", hint: "Transverse colon", notes: [
      ["Path", "The front of the superior mesenteric artery just below the pancreas, into the transverse mesocolon."],
      ["Feeds", "The transverse colon; its left branch meets the left colic in the marginal artery."],
      ["Word by word", "Colic: colon."]
    ] },
    inf_pancreaticoduodenal: { name: "Inferior pancreaticoduodenal arteries", hint: "Head of the pancreas and duodenum", notes: [
      ["Path", "The first branch of the superior mesenteric artery, back up to the head of the pancreas."],
      ["Feeds", "The head of the pancreas and the lower duodenum, joining the superior pancreaticoduodenal from the celiac: the link between foregut and midgut supplies."],
      ["Word by word", "Inferior: lower. Pancreaticoduodenal: pancreas + duodenum."]
    ] },
    ima_trunk: { name: "Inferior mesenteric artery", hint: "At L3, to the left colon", notes: [
      ["Path", "The aorta at L3."],
      ["Feeds", "Gives off the left colic, sigmoid and superior rectal arteries."],
      ["Word by word", "Inferior: lower. Mesenteric: mesentery."]
    ] },
    left_colic: { name: "Left colic artery", hint: "Descending colon", notes: [
      ["Path", "The inferior mesenteric artery, up and left; splits into an ascending branch to the splenic flexure and a descending one."],
      ["Feeds", "The descending colon and the left end of the transverse colon."],
      ["Word by word", "Colic: colon."]
    ] },
    sigmoid_a: { name: "Sigmoid arteries", hint: "Sigmoid colon", notes: [
      ["Path", "The inferior mesenteric artery, two to four branches into the sigmoid mesocolon."],
      ["Feeds", "The sigmoid colon."],
      ["Word by word", "Sigmoid: S-shaped."]
    ] },
    sup_rectal: { name: "Superior rectal artery", hint: "The IMA’s end; the rectum", notes: [
      ["Path", "The continuation of the inferior mesenteric artery, over the left common iliac vessels into the pelvis."],
      ["Feeds", "The upper rectum, meeting the middle and inferior rectal arteries; its branches feed the hemorrhoidal cushions."],
      ["Word by word", "Superior: upper. Rectal: of the rectum."]
    ] },
    marginal_a: { name: "Marginal artery", hint: "Of Drummond; links all the colic arteries along the colon", also: ["Marginal artery of Drummond"], notes: [
      ["Path", "A continuous arcade along the inner border of the colon, formed by the colic arteries."],
      ["Feeds", "The whole colon, linking the superior and inferior mesenteric arteries so one can take over for the other."],
      ["When it goes wrong", "Thin or absent at the splenic flexure, the part of the colon most at risk when blood pressure falls."],
      ["Word by word", "Marginal: of the edge."]
    ] },
    renal_a_trunk: { name: "Renal artery", hint: "The right one passes behind the IVC", notes: [
      ["Path", "The aorta at L1–2, behind the renal vein."],
      ["Feeds", "Splits at the hilum into anterior and posterior branches."],
      ["Word by word", "Renal: kidney."]
    ] },
    renal_divisions: { name: "Anterior and posterior branches of the renal artery", hint: "Where the renal artery splits, at the kidney", notes: [
      ["Path", "The renal artery at the hilum."],
      ["Feeds", "The anterior branch feeds four of the kidney’s five segments, the posterior branch the back one; a nearly bloodless plane lies between them."],
      ["Word by word", "Renal: kidney."]
    ] },
    intrarenal_a: { name: "Intrarenal arteries", hint: "Segmental and interlobar, inside the kidney", notes: [
      ["Path", "The anterior and posterior branches, as segmental then interlobar arteries between the pyramids."],
      ["Feeds", "Each segmental artery feeds one segment of the kidney, with no overlap: a blocked one kills its segment."],
      ["Word by word", "Intrarenal: within the kidney."]
    ] },
    portal_v: { name: "Hepatic portal vein", hint: "All the gut’s blood, into the liver", notes: [
      ["Path", "Behind the neck of the pancreas, 8 cm up to the porta hepatis, splitting into right and left branches."],
      ["Drains", "The gut, spleen and pancreas, delivered to the liver for processing. Drawn purple, the usual color for the portal system."],
      ["When it goes wrong", "A shunt made through the liver (TIPS) joins it to a hepatic vein to lower portal pressure. It can clot in cirrhosis and pancreatitis."],
      ["Word by word", "Hepatic: liver. Portal: gateway."]
    ] },
    smv: { name: "Superior mesenteric vein", hint: "Small bowel and right colon", notes: [
      ["Path", "The small bowel and right colon, up the root of the mesentery to the right of the superior mesenteric artery, joining the splenic vein behind the pancreas."],
      ["Drains", "The jejunum, ileum, cecum, appendix, ascending and transverse colon, and the head of the pancreas."],
      ["Word by word", "Superior: upper. Mesenteric: mesentery."]
    ] },
    splenic_v: { name: "Splenic vein", hint: "Behind the pancreas, joins the SMV to form the portal vein", notes: [
      ["Path", "The spleen, behind the pancreas (straighter than the artery), to join the superior mesenteric vein; it usually receives the inferior mesenteric vein."],
      ["Drains", "The spleen, the body and tail of the pancreas, and the stomach."],
      ["When it goes wrong", "Pancreatitis or a pancreatic cancer can clot it: an enlarged spleen and varices in the stomach only."],
      ["Word by word", "Splenic: spleen."]
    ] },
    imv: { name: "Inferior mesenteric vein", hint: "Left colon, into the splenic vein", notes: [
      ["Path", "The upper rectum and left colon, up the left behind the peritoneum into the splenic vein (sometimes the superior mesenteric vein)."],
      ["Drains", "The upper rectum, sigmoid and descending colon."],
      ["Word by word", "Inferior: lower. Mesenteric: mesentery."]
    ] },
    portal_tribs: { name: "Tributaries of the portal system", hint: "Colic, sigmoid and gastro-omental veins", notes: [
      ["Path", "With the matching arteries: the colic and sigmoid veins into the mesenteric veins, the gastro-omental veins along the greater curve of the stomach into the splenic and superior mesenteric veins."],
      ["Drains", "The colon and the stomach."],
      ["Word by word", "Portal: gateway. Tributaries: feeding streams."]
    ] },
    int_iliac_trunk: { name: "Internal iliac artery", hint: "Into the pelvis; anterior and posterior divisions", notes: [
      ["Path", "The common iliac at the pelvic brim, 4 cm into the pelvis."],
      ["Feeds", "Anterior division: the pelvic organs, obturator, internal pudendal and inferior gluteal. Posterior division: iliolumbar, lateral sacral and superior gluteal."],
      ["Word by word", "Internal: inner. Iliac: of the ilium."]
    ] },
    sup_gluteal_a: { name: "Superior gluteal artery", hint: "Out through the greater sciatic notch to the buttock", notes: [
      ["Path", "The posterior division of the internal iliac, out of the pelvis through the greater sciatic foramen above the piriformis."],
      ["Feeds", "The gluteus medius and minimus, tensor fasciae latae and the hip joint."],
      ["When it goes wrong", "Torn in pelvic fractures. Injections go into the upper outer part of the buttock to keep clear of it and the sciatic nerve."],
      ["Word by word", "Superior: upper. Gluteal: buttock."]
    ] },
    inf_gluteal_a: { name: "Inferior gluteal artery", hint: "Lower buttock", notes: [
      ["Path", "The anterior division of the internal iliac, out through the greater sciatic foramen below the piriformis with the sciatic nerve."],
      ["Feeds", "The gluteus maximus, the back of the hip and the top of the hamstrings."],
      ["Word by word", "Inferior: lower. Gluteal: buttock."]
    ] },
    obturator_a: { name: "Obturator artery", hint: "Through the obturator canal to the inner thigh", notes: [
      ["Path", "The anterior division of the internal iliac, along the side wall of the pelvis and out through the obturator canal."],
      ["Feeds", "The adductor muscles of the inner thigh and the head of the femur (through the ligament of the head)."],
      ["When it goes wrong", "In up to a third of people it comes from the inferior epigastric artery instead and crosses the pubic bone (the “corona mortis”), a hazard in hernia and pelvic surgery."],
      ["Word by word", "Obturator: stopper (of the hip bone’s hole)."]
    ] },
    int_pudendal_a: { name: "Internal pudendal artery", hint: "The perineum and genitals", notes: [
      ["Path", "The anterior division of the internal iliac, out of the pelvis below the piriformis, around the ischial spine and into the perineum through the lesser sciatic foramen."],
      ["Feeds", "The perineum: the anal canal, the muscles and skin of the perineum, and the erectile tissue of the penis or clitoris."],
      ["Word by word", "Internal: inner. Pudendal: genital."]
    ] },
    iliolumbar_a: { name: "Iliolumbar artery", hint: "Back up to the iliac fossa and lower back", notes: [
      ["Path", "The posterior division of the internal iliac, back up out of the pelvis behind the psoas."],
      ["Feeds", "The iliacus and the iliac fossa (iliac branch), the psoas and quadratus lumborum (lumbar branch) and the spinal canal (spinal branch)."],
      ["Word by word", "Iliolumbar: ilium + lower back."]
    ] },
    penile_a: { name: "Arteries of the penis", hint: "Dorsal and deep", notes: [
      ["Path", "The internal pudendal artery in the perineum: the deep artery into the middle of each corpus cavernosum, the dorsal artery along the top of the penis."],
      ["Feeds", "The erectile tissue (deep arteries, which widen to cause an erection) and the skin and glans (dorsal arteries)."],
      ["When it goes wrong", "Drugs for erectile dysfunction relax the smooth muscle of these arteries; narrowed arteries are a common cause of erectile dysfunction."],
      ["Word by word", "Penile: of the penis."]
    ] },
    int_iliac_v_trunk: { name: "Internal iliac vein", hint: "Drains the pelvis", notes: [
      ["Path", "The pelvic plexuses, joining the external iliac at the pelvic brim."],
      ["Drains", "The pelvis."],
      ["Word by word", "Internal: inner. Iliac: of the ilium."]
    ] },
    gluteal_v: { name: "Gluteal veins", hint: "The buttock", notes: [
      ["Path", "The buttock, back in through the greater sciatic foramen with the gluteal arteries."],
      ["Drains", "The gluteal muscles and the back of the thigh."],
      ["Word by word", "Gluteal: buttock."]
    ] },
    int_pudendal_v: { name: "Internal pudendal vein", hint: "The perineum", notes: [
      ["Path", "The perineum, back along the internal pudendal artery into the pelvis."],
      ["Drains", "The anal canal, the perineum and the deep veins of the penis or clitoris."],
      ["Word by word", "Internal: inner. Pudendal: genital."]
    ] },
    lateral_sacral_v: { name: "Lateral sacral veins", hint: "Front of the sacrum", notes: [
      ["Path", "The front of the sacrum, with the lateral sacral arteries."],
      ["Drains", "The sacral canal and its venous plexus."],
      ["Word by word", "Lateral: to the side. Sacral: of the sacrum."]
    ] },
    iliolumbar_v: { name: "Iliolumbar vein", hint: "The lower back and hip bone", notes: [
      ["Path", "The iliac fossa and lower back, into the common iliac vein."],
      ["Drains", "The iliacus, psoas and quadratus lumborum."],
      ["Word by word", "Iliolumbar: ilium + lower back."]
    ] },
    axillary_trunk: { name: "Axillary artery", hint: "The subclavian renamed at the first rib, through the armpit", notes: [
      ["Path", "The subclavian at the first rib, down the armpit to the teres major."],
      ["Feeds", "Six branches, then the brachial artery."],
      ["Word by word", "Axillary: armpit."]
    ] },
    thoracoacromial: { name: "Thoracoacromial artery", hint: "Short stem to the chest and shoulder muscles", notes: [
      ["Path", "The second part of the axillary artery, piercing the clavipectoral fascia and splitting at once into four."],
      ["Feeds", "The pectoral muscles (pectoral branches), the deltoid, the acromion and the collarbone."],
      ["Word by word", "Thoraco: chest. Acromial: shoulder-top."]
    ] },
    lateral_thoracic_a: { name: "Lateral thoracic artery", hint: "Down the side of the chest; the breast", notes: [
      ["Path", "The second part of the axillary artery, down the side of the chest along the pectoralis minor."],
      ["Feeds", "The serratus anterior, the pectorals and the side of the breast."],
      ["Word by word", "Lateral: to the side. Thoracic: chest."]
    ] },
    subscapular_a: { name: "Subscapular artery", hint: "With its circumflex scapular and thoracodorsal branches", notes: [
      ["Path", "The third part of the axillary artery, the largest branch, down along the subscapularis."],
      ["Feeds", "The subscapularis, the back of the shoulder blade (circumflex scapular artery, through the triangular space) and the latissimus dorsi (thoracodorsal artery)."],
      ["When it goes wrong", "The thoracodorsal artery feeds the latissimus dorsi flap used in breast reconstruction."],
      ["Word by word", "Subscapular: under the scapula."]
    ] },
    circumflex_humeral: { name: "Circumflex humeral arteries", hint: "Around the neck of the humerus", notes: [
      ["Path", "The third part of the axillary artery, around the surgical neck of the humerus; the posterior one is larger and runs with the axillary nerve."],
      ["Feeds", "The deltoid, the shoulder joint and the head of the humerus."],
      ["When it goes wrong", "Torn with the axillary nerve in fractures of the surgical neck."],
      ["Word by word", "Circumflex: bending around. Humeral: of the humerus."]
    ] },
    suprascapular_a: { name: "Suprascapular artery", hint: "Over the scapular notch to the shoulder blade muscles", notes: [
      ["Path", "The thyrocervical trunk, back across the neck over the suprascapular ligament (the nerve goes under it) onto the back of the shoulder blade."],
      ["Feeds", "The supraspinatus, infraspinatus and the shoulder joint; part of the scapular anastomosis."],
      ["Word by word", "Suprascapular: above the scapula."]
    ] },
    brachial_trunk: { name: "Brachial artery", hint: "Inner upper arm, felt at the elbow crease", notes: [
      ["Path", "The axillary artery, down the inner arm to the elbow crease."],
      ["Feeds", "The arm, then the radial and ulnar arteries."],
      ["Word by word", "Brachial: arm."]
    ] },
    deep_brachial: { name: "Deep brachial artery", hint: "Profunda brachii; spirals around the back with the radial nerve", also: ["Profunda brachii"], notes: [
      ["Path", "The brachial artery near its start, spiraling around the back of the humerus in the radial groove with the radial nerve."],
      ["Feeds", "The triceps and the back of the arm; ends as the radial and middle collateral arteries at the elbow."],
      ["Word by word", "Brachial: arm."]
    ] },
    collateral_a: { name: "Collateral arteries of the elbow", hint: "The network around the joint", notes: [
      ["Path", "The brachial and deep brachial arteries above the elbow, meeting the recurrent branches from below."],
      ["Feeds", "The elbow joint and a bypass around it, so the forearm keeps its blood with the elbow bent."],
      ["Word by word", "Collateral: alongside."]
    ] },
    radial_trunk: { name: "Radial artery", hint: "Thumb side of the forearm; felt at the wrist", notes: [
      ["Path", "The brachial artery at the elbow, down the thumb side of the forearm."],
      ["Feeds", "The thumb side of the forearm, then the palm as the deep palmar arch."],
      ["Word by word", "Radial: radius-side."]
    ] },
    palmar_carpal_r: { name: "Palmar carpal branch of the radial artery", hint: "Across the front of the wrist", notes: [
      ["Path", "The radial artery at the wrist, across the front of the carpus."],
      ["Feeds", "The wrist joint, meeting the palmar carpal branch of the ulnar."],
      ["Word by word", "Palmar: palm-side. Carpal: wrist. Radial: radius-side."]
    ] },
    dorsal_carpal_arch: { name: "Dorsal carpal arch", hint: "Network on the back of the wrist", notes: [
      ["Path", "The radial artery in the snuffbox with branches from the ulnar and interosseous arteries, across the back of the wrist."],
      ["Feeds", "The back of the wrist and, by the dorsal metacarpal arteries, the backs of the fingers."],
      ["Word by word", "Dorsal: back-side. Carpal: wrist. Anastomosis: a joining of vessels."]
    ] },
    deep_palmar_arch: { name: "Deep palmar arch", hint: "Mainly from the radial artery, under the tendons", notes: [
      ["Path", "The radial artery entering the palm, with the deep branch of the ulnar; a finger-breadth closer to the wrist than the superficial arch, on the metacarpals under the flexor tendons."],
      ["Feeds", "The palmar metacarpal arteries, which join the common palmar digital arteries, and the thumb and index finger (princeps pollicis and radialis indicis)."],
      ["Word by word", "Palmar: palm-side."]
    ] },
    ulnar_trunk: { name: "Ulnar artery", hint: "Little-finger side of the forearm", notes: [
      ["Path", "The brachial artery at the elbow, down the inner forearm."],
      ["Feeds", "The forearm, then the superficial palmar arch."],
      ["Word by word", "Ulnar: ulna-side."]
    ] },
    ulnar_recurrent: { name: "Ulnar recurrent arteries", hint: "Back up to the elbow", notes: [
      ["Path", "The ulnar artery just below the elbow, back up to the inner side of the joint."],
      ["Feeds", "The elbow, meeting the ulnar collateral arteries."],
      ["Word by word", "Ulnar: ulna-side. Recurrent: running back."]
    ] },
    common_interosseous: { name: "Common interosseous artery", hint: "Short, from the ulnar", notes: [
      ["Path", "The ulnar artery just below the elbow, a short trunk that splits into anterior and posterior interosseous arteries."],
      ["Feeds", "The deep forearm on either side of the interosseous membrane."],
      ["Word by word", "Common: shared. Interosseous: between bones."]
    ] },
    post_interosseous: { name: "Posterior interosseous artery", hint: "Back of the forearm", notes: [
      ["Path", "The common interosseous artery, back over the top of the interosseous membrane; the recurrent branch goes back up to the elbow."],
      ["Feeds", "The extensor muscles of the forearm."],
      ["Word by word", "Posterior: back. Interosseous: between bones."]
    ] },
    dorsal_carpal_u: { name: "Dorsal carpal branch of the ulnar artery", hint: "Around to the back of the wrist", notes: [
      ["Path", "The ulnar artery at the wrist, around the back to the dorsal carpal arch."],
      ["Feeds", "The back of the wrist and the little finger."],
      ["Word by word", "Dorsal: back-side. Carpal: wrist. Ulnar: ulna-side."]
    ] },
    superficial_palmar_arch: { name: "Superficial palmar arch", hint: "Mainly from the ulnar artery, just under the palm", notes: [
      ["Path", "The ulnar artery in the palm, completed by a branch of the radial; just under the palmar fascia at the level of the outstretched thumb’s web."],
      ["Feeds", "Three common palmar digital arteries to the webs, splitting into the proper digital arteries along the fingers."],
      ["When it goes wrong", "Cut in palm wounds: a cut arch bleeds from both ends, because it is fed from both sides."],
      ["Word by word", "Superficial: near the surface. Palmar: palm-side."]
    ] },
    femoral_trunk: { name: "Femoral artery", hint: "The external iliac renamed under the inguinal ligament", notes: [
      ["Path", "The external iliac under the inguinal ligament, down the thigh to the adductor hiatus."],
      ["Feeds", "The deep femoral artery and the thigh; then the popliteal artery."],
      ["Word by word", "Femoral: thigh."]
    ] },
    deep_femoral: { name: "Deep femoral artery", hint: "Profunda femoris; most of the thigh muscles", also: ["Profunda femoris"], notes: [
      ["Path", "The back of the femoral artery 4 cm below the ligament, down behind it between the pectineus and adductor longus."],
      ["Feeds", "Most of the thigh: the adductors, hamstrings (perforating arteries) and the femur, plus the circumflex femorals."],
      ["When it goes wrong", "Keeps the leg alive when the femoral artery blocks lower down; bleeds heavily in fractures of the femoral shaft."],
      ["Word by word", "Femoral: thigh."]
    ] },
    circumflex_femoral: { name: "Circumflex femoral arteries", hint: "Around the neck of the femur; the medial one feeds the femoral head", notes: [
      ["Path", "The deep femoral artery (sometimes the femoral), around the neck of the femur: the medial one backward between pectineus and iliopsoas, the lateral one outward under the sartorius."],
      ["Feeds", "The hip joint and the head and neck of the femur (mostly the medial one, by retinacular arteries up the neck); the lateral one feeds the quadriceps and the knee (descending branch)."],
      ["When it goes wrong", "A displaced fracture of the femoral neck tears the retinacular arteries, and the head can die (avascular necrosis), so in older people the head is often replaced rather than fixed with screws."],
      ["Word by word", "Circumflex: bending around. Femoral: thigh."]
    ] },
    perforating_a: { name: "Perforating arteries", hint: "Through the adductor magnus to the hamstrings", notes: [
      ["Path", "The deep femoral artery, three or four branches piercing the adductor magnus close to the femur."],
      ["Feeds", "The hamstrings and the back of the thigh, and the shaft of the femur."],
      ["Word by word", "Perforating: piercing."]
    ] },
    superficial_femoral_br: { name: "Superficial branches of the femoral artery", hint: "Epigastric and external pudendal", notes: [
      ["Path", "The femoral artery just below the inguinal ligament, small branches up over the ligament and inward."],
      ["Feeds", "The skin of the lower abdomen (superficial epigastric) and of the groin and genitals (external pudendal arteries)."],
      ["Word by word", "Superficial: near the surface. Femoral: thigh."]
    ] },
    post_tibial_trunk: { name: "Posterior tibial artery", hint: "Down the back of the calf, behind the inner ankle bone", notes: [
      ["Path", "The popliteal artery below the popliteus, down the calf to behind the inner ankle."],
      ["Feeds", "The calf, then the plantar arteries."],
      ["Word by word", "Posterior: back. Tibial: tibia-side."]
    ] },
    calcaneal_pt: { name: "Calcaneal branches of the posterior tibial artery", hint: "The heel", notes: [
      ["Path", "The posterior tibial artery just above the ankle, back to the heel."],
      ["Feeds", "The heel pad and the skin of the heel."],
      ["When it goes wrong", "When the posterior tibial artery is diseased, a heel ulcer heals badly."],
      ["Word by word", "Calcaneal: of the calcaneus (heel bone). Posterior: back. Tibial: tibia-side."]
    ] },
    dp_trunk: { name: "Dorsalis pedis artery", hint: "The anterior tibial continued over the top of the foot", notes: [
      ["Path", "The anterior tibial at the ankle, over the top of the foot."],
      ["Feeds", "Gives off the lateral tarsal and arcuate arteries, then dives into the sole."],
      ["Word by word", "Dorsalis: back-side. Pedis: of the foot."]
    ] },
    lateral_tarsal: { name: "Lateral tarsal artery", hint: "Across the top of the foot", notes: [
      ["Path", "The dorsalis pedis near the ankle, outward under the short toe extensor."],
      ["Feeds", "The outer tarsal bones and the extensor digitorum brevis."],
      ["Word by word", "Lateral: to the side. Tarsal: ankle."]
    ] },
    arcuate_a: { name: "Arcuate artery and dorsal metatarsal arteries", hint: "Top of the foot to the toes", notes: [
      ["Path", "The dorsalis pedis at the base of the metatarsals, curving outward over them; its dorsal metatarsal arteries run to the toe webs and split into dorsal digital arteries."],
      ["Feeds", "The top of the foot and the backs of the toes."],
      ["Word by word", "Arcuate: arched. Dorsal: back-side."]
    ] },
    deep_plantar_a: { name: "Deep plantar artery", hint: "Dives between the first two metatarsals to complete the plantar arch", notes: [
      ["Path", "The end of the dorsalis pedis, straight down between the first and second metatarsals into the sole."],
      ["Feeds", "Completes the plantar arch, joining the lateral plantar artery, and feeds the big toe."],
      ["Word by word", "Plantar: sole-side."]
    ] },
    medial_plantar_a: { name: "Medial plantar artery", hint: "Inner sole", notes: [
      ["Path", "The posterior tibial artery under the flexor retinaculum, the smaller branch, along the inner sole under the abductor hallucis."],
      ["Feeds", "The inner sole and the big toe."],
      ["Word by word", "Medial: nearer the midline. Plantar: sole-side."]
    ] },
    lateral_plantar_a: { name: "Lateral plantar artery", hint: "Outer sole, then curving across as the plantar arch", notes: [
      ["Path", "The posterior tibial artery, the larger branch, obliquely across the sole to the base of the fifth metatarsal, then curving inward as the plantar arch."],
      ["Feeds", "The outer sole and the small toes; the plantar arch."],
      ["Word by word", "Lateral: to the side. Plantar: sole-side."]
    ] },
    plantar_arch: { name: "Plantar arch and digital arteries", hint: "Deep in the sole, out to the toes", notes: [
      ["Path", "The lateral plantar artery curving across the bases of the metatarsals, completed by the deep plantar artery; four plantar metatarsal arteries run forward, link to the dorsal ones (perforating branches) and split into the common and proper plantar digital arteries."],
      ["Feeds", "The toes and the front of the sole."],
      ["Word by word", "Plantar: sole-side. Digital: finger or toe."]
    ] }
  },

  groups: {
    ra: { part: "chambers", main: true, units: ["ra"] },
    rv: { part: "chambers", main: true, units: ["rv"] },
    la: { part: "chambers", main: true, units: ["la"] },
    lv: { part: "chambers", main: true, units: ["lv"] },
    papillary: { part: "chambers", units: ["pap_ant_rv", "pap_inf_rv", "pap_sept_rv", "pap_inf_lv"] },
    aortic_valve: { part: "valves", main: true, from: "front", units: ["leaflet_lc", "leaflet_rc", "leaflet_nc"] },
    pulmonary_valve: { part: "valves", main: true, units: ["pv_ant", "pv_left", "pv_right"] },
    tricuspid: { part: "valves", main: true, units: ["tri_septal", "tri_inf"] },
    mitral: { part: "valves", main: true, from: "front", units: ["mitral_post"] },
    lca: { part: "coronary", main: true, units: ["lca_main", "lad", "cx"] },
    rca: { part: "coronary", main: true, units: ["rca"] },
    coronary_sinus: { part: "coronary", main: true, units: ["coronary_sinus"] },
    cardiac_veins: { part: "coronary", main: true, units: ["great_cardiac_v", "middle_cardiac_v", "inf_lv_v"] },
    asc_aorta: { part: "great", main: true, units: ["asc_aorta"] },
    aortic_arch: { part: "great", main: true, units: ["aortic_arch"] },
    pulmonary_trunk: { part: "great", main: true, units: ["pulmonary_trunk"] },
    pulmonary_arteries: { part: "great", main: true, units: ["pulm_artery", "lobar_pa", "segmental_pa"] },
    pulmonary_veins: { part: "great", main: true, units: ["sup_pv", "inf_pv", "segmental_pv"] },
    svc: { part: "great", main: true, units: ["svc"] },
    ivc: { part: "great", main: true, units: ["ivc"] },
    common_carotid: { part: "neck", main: true, units: ["common_carotid"] },
    ext_carotid: { part: "neck", main: true, units: ["ext_carotid"] },
    int_carotid: { part: "neck", main: true, units: ["int_carotid"] },
    vertebral_a: { part: "neck", main: true, units: ["vertebral_a"] },
    asc_pharyngeal: { part: "neck", units: ["asc_pharyngeal"] },
    thyrocervical: { part: "neck", units: ["thyrocervical_trunk", "inferior_thyroid", "transverse_cervical", "suprascapular_a"] },
    costocervical: { part: "neck", units: ["costocervical"] },
    int_jugular: { part: "neck", main: true, units: ["int_jugular"] },
    ext_jugular: { part: "neck", main: true, units: ["ext_jugular"] },
    ant_jugular: { part: "neck", units: ["ant_jugular"] },
    vertebral_v: { part: "neck", units: ["vertebral_v"] },
    sup_thyroid_v: { part: "neck", units: ["sup_thyroid_v"] },
    lingual_v: { part: "neck", units: ["lingual_v"] },
    facial_a: { part: "face", main: true, from: "corner", units: ["facial_a_trunk", "labial_a", "angular_a", "submental_a"] },
    sup_temporal: { part: "face", main: true, units: ["stemporal_trunk", "frontal_branch", "transverse_facial"] },
    occipital_a: { part: "face", units: ["occipital_a"] },
    maxillary: { part: "face", main: true, units: ["maxillary_trunk", "inferior_alveolar", "deep_temporal", "buccal_a", "post_sup_alveolar", "infraorbital", "palatine_a", "sphenopalatine", "pterygoid_canal_a"] },
    middle_meningeal: { part: "face", main: true, units: ["middle_meningeal"] },
    ophthalmic: { part: "face", main: true, from: "corner", units: ["ophthalmic_trunk", "central_retinal", "ciliary_a", "lacrimal_a", "ethmoidal_a", "supraorbital_a", "supratrochlear_a"] },
    facial_v: { part: "face", main: true, from: "corner", units: ["facial_v_trunk", "angular_v", "labial_v", "submental_v"] },
    retromandibular_v: { part: "face", units: ["retromandibular_v"] },
    stemporal_v: { part: "face", units: ["stemporal_v"] },
    maxillary_v: { part: "face", units: ["maxillary_v"] },
    occipital_v: { part: "face", units: ["occipital_v"] },
    post_auricular_v: { part: "face", units: ["post_auricular_v"] },
    ophthalmic_v: { part: "face", units: ["ophthalmic_v"] },
    basilar: { part: "brain", main: true, from: "chin", units: ["basilar"] },
    pontine_branches: { part: "brain", units: ["pontine_branches"] },
    aca: { part: "brain", main: true, from: "side", units: ["aca_trunk", "pericallosal", "callosomarginal", "orbitofrontal_a"] },
    acom: { part: "brain", main: true, from: "chin", units: ["acom"] },
    mca: { part: "brain", main: true, from: "side", units: ["mca_m1", "mca_m2", "mca_m3", "mca_cortical", "striate"] },
    pca: { part: "brain", main: true, from: "side", units: ["pca_trunk", "pca_branches"] },
    pcom: { part: "brain", main: true, from: "chin", units: ["pcom"] },
    cerebellar: { part: "brain", main: true, from: "back", units: ["sca", "aica", "pica"] },
    ant_spinal: { part: "brain", units: ["ant_spinal"] },
    dural_sinuses: { part: "brain", main: true, units: ["sss", "iss", "straight_sinus", "transverse_sinus", "sigmoid_sinus", "cavernous_sinus", "intercavernous", "petrosal_sinuses", "occipital_sinus", "basilar_plexus"] },
    brachiocephalic_trunk: { part: "chest", main: true, units: ["brachiocephalic_trunk"] },
    subclavian_a: { part: "chest", main: true, units: ["subclavian_a"] },
    thoracic_aorta: { part: "chest", main: true, units: ["thoracic_aorta"] },
    post_intercostal_a: { part: "chest", units: ["post_intercostal_a"] },
    sup_phrenic_a: { part: "chest", units: ["sup_phrenic_a"] },
    internal_thoracic: { part: "chest", main: true, units: ["int_thoracic_trunk", "sup_epigastric_a", "musculophrenic_a"] },
    brachiocephalic_v: { part: "chest", main: true, units: ["brachiocephalic_v"] },
    subclavian_v: { part: "chest", main: true, units: ["subclavian_v"] },
    azygos: { part: "chest", main: true, units: ["azygos_v", "hemiazygos_v", "acc_hemiazygos_v", "sup_intercostal_v", "subcostal_v", "asc_lumbar_v"] },
    int_thoracic_v: { part: "chest", units: ["int_thoracic_v"] },
    sup_phrenic_v: { part: "chest", units: ["sup_phrenic_v"] },
    abdominal_aorta: { part: "abdomen", main: true, units: ["abdominal_aorta"] },
    celiac: { part: "abdomen", main: true, units: ["celiac_trunk", "left_gastric", "splenic_a", "hepatic_a", "gastroduodenal"] },
    sma: { part: "abdomen", main: true, units: ["sma_trunk", "ileocolic", "right_colic", "middle_colic", "inf_pancreaticoduodenal"] },
    ima: { part: "abdomen", main: true, units: ["ima_trunk", "left_colic", "sigmoid_a", "sup_rectal", "marginal_a"] },
    renal_a: { part: "abdomen", main: true, units: ["renal_a_trunk", "renal_divisions", "intrarenal_a"] },
    gonadal_a: { part: "abdomen", units: ["gonadal_a"] },
    inf_suprarenal: { part: "abdomen", units: ["inf_suprarenal"] },
    inf_phrenic_a: { part: "abdomen", units: ["inf_phrenic_a"] },
    lumbar_a: { part: "abdomen", units: ["lumbar_a"] },
    renal_v: { part: "abdomen", main: true, units: ["renal_v"] },
    intrarenal_v: { part: "abdomen", units: ["intrarenal_v"] },
    hepatic_v: { part: "abdomen", main: true, from: "back", units: ["hepatic_v"] },
    gonadal_v: { part: "abdomen", units: ["gonadal_v"] },
    lumbar_v: { part: "abdomen", units: ["lumbar_v"] },
    portal: { part: "abdomen", main: true, units: ["portal_v", "smv", "splenic_v", "imv", "portal_tribs"] },
    common_iliac_a: { part: "pelvis", main: true, units: ["common_iliac_a"] },
    external_iliac_a: { part: "pelvis", main: true, units: ["external_iliac_a"] },
    internal_iliac: { part: "pelvis", main: true, units: ["int_iliac_trunk", "sup_gluteal_a", "inf_gluteal_a", "obturator_a", "int_pudendal_a", "iliolumbar_a", "penile_a"] },
    inf_epigastric_a: { part: "pelvis", units: ["inf_epigastric_a"] },
    median_sacral: { part: "pelvis", units: ["median_sacral"] },
    common_iliac_v: { part: "pelvis", main: true, units: ["common_iliac_v"] },
    external_iliac_v: { part: "pelvis", main: true, units: ["external_iliac_v"] },
    internal_iliac_v: { part: "pelvis", main: true, units: ["int_iliac_v_trunk", "gluteal_v", "int_pudendal_v", "lateral_sacral_v", "iliolumbar_v"] },
    penile_v: { part: "pelvis", units: ["penile_v"] },
    inf_epigastric_v: { part: "pelvis", units: ["inf_epigastric_v"] },
    axillary: { part: "shoulder", main: true, units: ["axillary_trunk", "thoracoacromial", "lateral_thoracic_a", "subscapular_a", "circumflex_humeral"] },
    brachial: { part: "shoulder", main: true, units: ["brachial_trunk", "deep_brachial", "collateral_a"] },
    cephalic_v: { part: "shoulder", main: true, units: ["cephalic_v"] },
    basilic_v: { part: "shoulder", main: true, from: "front", units: ["basilic_v"] },
    median_cubital: { part: "shoulder", main: true, units: ["median_cubital"] },
    axillary_v: { part: "shoulder", main: true, units: ["axillary_v"] },
    brachial_v: { part: "shoulder", units: ["brachial_v"] },
    circumflex_humeral_v: { part: "shoulder", units: ["circumflex_humeral_v"] },
    subscapular_v: { part: "shoulder", units: ["subscapular_v"] },
    lateral_thoracic_v: { part: "shoulder", units: ["lateral_thoracic_v"] },
    suprascapular_v: { part: "shoulder", units: ["suprascapular_v"] },
    radial: { part: "forearm", main: true, units: ["radial_trunk", "palmar_carpal_r", "dorsal_carpal_arch", "deep_palmar_arch"] },
    ulnar: { part: "forearm", main: true, units: ["ulnar_trunk", "ulnar_recurrent", "common_interosseous", "post_interosseous", "dorsal_carpal_u", "superficial_palmar_arch"] },
    digital_a_hand: { part: "forearm", units: ["digital_a_hand"] },
    forearm_deep_v: { part: "forearm", units: ["forearm_deep_v"] },
    median_antebrachial_v: { part: "forearm", units: ["median_antebrachial_v"] },
    dorsal_venous_network: { part: "forearm", main: true, units: ["dorsal_venous_network"] },
    palmar_venous: { part: "forearm", units: ["palmar_venous"] },
    femoral: { part: "thigh", main: true, units: ["femoral_trunk", "deep_femoral", "circumflex_femoral", "perforating_a", "superficial_femoral_br"] },
    femoral_v: { part: "thigh", main: true, units: ["femoral_v"] },
    deep_femoral_v: { part: "thigh", units: ["deep_femoral_v"] },
    great_saphenous: { part: "thigh", main: true, from: "front", units: ["great_saphenous"] },
    circumflex_femoral_v: { part: "thigh", units: ["circumflex_femoral_v"] },
    external_pudendal_v: { part: "thigh", units: ["external_pudendal_v"] },
    superficial_epigastric_v: { part: "thigh", units: ["superficial_epigastric_v"] },
    perforating_v: { part: "thigh", units: ["perforating_v"] },
    popliteal_a: { part: "lowerleg", main: true, units: ["popliteal_a"] },
    genicular_a: { part: "lowerleg", units: ["genicular_a"] },
    anterior_tibial: { part: "lowerleg", main: true, units: ["anterior_tibial"] },
    post_tibial: { part: "lowerleg", main: true, units: ["post_tibial_trunk", "calcaneal_pt"] },
    fibular_a: { part: "lowerleg", main: true, units: ["fibular_a"] },
    dorsalis_pedis: { part: "lowerleg", main: true, units: ["dp_trunk", "lateral_tarsal", "arcuate_a", "deep_plantar_a"] },
    plantar: { part: "lowerleg", main: true, from: "sole", units: ["medial_plantar_a", "lateral_plantar_a", "plantar_arch"] },
    popliteal_v: { part: "lowerleg", main: true, units: ["popliteal_v"] },
    small_saphenous: { part: "lowerleg", main: true, units: ["small_saphenous"] },
    deep_leg_v: { part: "lowerleg", units: ["deep_leg_v"] },
    genicular_v: { part: "lowerleg", units: ["genicular_v"] },
    dorsal_venous_arch: { part: "lowerleg", main: true, units: ["dorsal_venous_arch"] },
    plantar_v: { part: "lowerleg", units: ["plantar_v"] }
  },

  units: {
    ra: { color: "heart", layer: 2, pieces: ["ra"] },
    rv: { color: "heart", layer: 2, pieces: ["rv"] },
    la: { color: "heart", layer: 2, from: "back", pieces: ["la"] },
    lv: { color: "heart", layer: 2, pieces: ["lv"] },
    pap_ant_rv: { color: "papillary", layer: 3, pieces: ["pap_ant_rv"] },
    pap_inf_rv: { color: "papillary", layer: 3, pieces: ["pap_inf_rv"] },
    pap_sept_rv: { color: "papillary", layer: 3, pieces: ["pap_sept_rv"] },
    pap_inf_lv: { color: "papillary", layer: 3, from: "back", pieces: ["pap_inf_lv"] },
    leaflet_lc: { color: "valve", layer: 3, from: "back", pieces: ["leaflet_lc"] },
    leaflet_rc: { color: "valve", layer: 3, pieces: ["leaflet_rc"] },
    leaflet_nc: { color: "valve", layer: 3, from: "back", pieces: ["leaflet_nc"] },
    pv_ant: { color: "valve", layer: 3, pieces: ["pv_ant"] },
    pv_left: { color: "valve", layer: 3, from: "back", pieces: ["pv_left"] },
    pv_right: { color: "valve", layer: 3, pieces: ["pv_right"] },
    tri_septal: { color: "valve", layer: 3, pieces: ["tri_septal"] },
    tri_inf: { color: "valve", layer: 3, pieces: ["tri_inf"] },
    mitral_post: { color: "valve", layer: 3, from: "back", pieces: ["mitral_post"] },
    lca_main: { color: "artery", layer: 2, pieces: ["lca_main"] },
    lad: { color: "artery", layer: 2, pieces: ["lad"] },
    cx: { color: "artery", layer: 2, from: "back", pieces: ["cx"] },
    rca: { color: "artery", layer: 2, pieces: ["rca"] },
    coronary_sinus: { color: "vein", layer: 1, from: "back", pieces: ["coronary_sinus"] },
    great_cardiac_v: { color: "vein", layer: 1, pieces: ["great_cardiac_v"] },
    middle_cardiac_v: { color: "vein", layer: 1, from: "back", pieces: ["middle_cardiac_v"] },
    inf_lv_v: { color: "vein", layer: 1, from: "back", pieces: ["inf_lv_v"] },
    asc_aorta: { color: "artery", layer: 2, pieces: ["asc_aorta"] },
    aortic_arch: { color: "artery", layer: 2, pieces: ["aortic_arch"] },
    pulmonary_trunk: { color: "pa", layer: 2, pieces: ["pulmonary_trunk"] },
    pulm_artery: { color: "pa", layer: 2, from: "back", pieces: ["pulm_artery_l", "pulm_artery_r"] },
    lobar_pa: { color: "pa", layer: 2, pieces: ["lobar_pa_r"] },
    segmental_pa: { color: "pa", layer: 2, pieces: ["segmental_pa_l", "segmental_pa_r"] },
    sup_pv: { color: "pv", layer: 1, from: "back", pieces: ["sup_pv_l", "sup_pv_r"] },
    inf_pv: { color: "pv", layer: 1, from: "back", pieces: ["inf_pv_l", "inf_pv_r"] },
    segmental_pv: { color: "pv", layer: 1, from: "back", pieces: ["segmental_pv_l", "segmental_pv_r"] },
    svc: { color: "vein", layer: 1, pieces: ["svc"] },
    ivc: { color: "vein", layer: 1, pieces: ["ivc"] },
    common_carotid: { color: "artery", layer: 2, pieces: ["common_carotid_l", "common_carotid_r"] },
    ext_carotid: { color: "artery", layer: 2, from: "side", pieces: ["ext_carotid_l", "ext_carotid_r"] },
    int_carotid: { color: "artery", layer: 2, from: "side", pieces: ["int_carotid_l", "int_carotid_r"] },
    vertebral_a: { color: "artery", layer: 2, from: "back", pieces: ["vertebral_a_l", "vertebral_a_r"] },
    asc_pharyngeal: { color: "artery", layer: 2, from: "side", pieces: ["asc_pharyngeal_l", "asc_pharyngeal_r"] },
    thyrocervical_trunk: { color: "artery", layer: 2, pieces: ["thyrocervical_trunk_l", "thyrocervical_trunk_r"] },
    inferior_thyroid: { color: "artery", layer: 2, pieces: ["inferior_thyroid_l", "inferior_thyroid_r"] },
    transverse_cervical: { color: "artery", layer: 2, from: "back", pieces: ["transverse_cervical_l", "transverse_cervical_r"] },
    costocervical: { color: "artery", layer: 2, from: "back", pieces: ["costocervical_l", "costocervical_r"] },
    int_jugular: { color: "vein", layer: 1, pieces: ["int_jugular_l", "int_jugular_r"] },
    ext_jugular: { color: "vein", layer: 1, from: "side", pieces: ["ext_jugular_l", "ext_jugular_r"] },
    ant_jugular: { color: "vein", layer: 1, pieces: ["ant_jugular_l", "ant_jugular_r"] },
    vertebral_v: { color: "vein", layer: 1, from: "back", pieces: ["vertebral_v_l", "vertebral_v_r"] },
    sup_thyroid_v: { color: "vein", layer: 1, pieces: ["sup_thyroid_v_l", "sup_thyroid_v_r"] },
    lingual_v: { color: "vein", layer: 1, from: "side", pieces: ["lingual_v_l", "lingual_v_r"] },
    facial_a_trunk: { color: "artery", layer: 2, pieces: ["facial_a_trunk_l", "facial_a_trunk_r"] },
    labial_a: { color: "artery", layer: 2, pieces: ["labial_a_l", "labial_a_r"] },
    angular_a: { color: "artery", layer: 2, pieces: ["angular_a_l", "angular_a_r"] },
    submental_a: { color: "artery", layer: 2, from: "chin", pieces: ["submental_a_l", "submental_a_r"] },
    stemporal_trunk: { color: "artery", layer: 2, from: "side", pieces: ["stemporal_trunk_l", "stemporal_trunk_r"] },
    frontal_branch: { color: "artery", layer: 2, from: "side", pieces: ["frontal_branch_l", "frontal_branch_r"] },
    transverse_facial: { color: "artery", layer: 2, from: "side", pieces: ["transverse_facial_l", "transverse_facial_r"] },
    occipital_a: { color: "artery", layer: 2, from: "back", pieces: ["occipital_a_l", "occipital_a_r"] },
    maxillary_trunk: { color: "artery", layer: 2, from: "side", pieces: ["maxillary_trunk_l", "maxillary_trunk_r"] },
    inferior_alveolar: { color: "artery", layer: 2, from: "side", pieces: ["inferior_alveolar_l", "inferior_alveolar_r"] },
    deep_temporal: { color: "artery", layer: 2, from: "side", pieces: ["deep_temporal_l", "deep_temporal_r"] },
    buccal_a: { color: "artery", layer: 2, from: "side", pieces: ["buccal_a_l", "buccal_a_r"] },
    post_sup_alveolar: { color: "artery", layer: 2, from: "side", pieces: ["post_sup_alveolar_l", "post_sup_alveolar_r"] },
    infraorbital: { color: "artery", layer: 2, pieces: ["infraorbital_l", "infraorbital_r"] },
    palatine_a: { color: "artery", layer: 2, from: "chin", pieces: ["palatine_a_l", "palatine_a_r"] },
    sphenopalatine: { color: "artery", layer: 2, from: "side", pieces: ["sphenopalatine_l", "sphenopalatine_r"] },
    pterygoid_canal_a: { color: "artery", layer: 2, from: "side", pieces: ["pterygoid_canal_a_l", "pterygoid_canal_a_r"] },
    middle_meningeal: { color: "artery", layer: 2, from: "side", pieces: ["middle_meningeal_l", "middle_meningeal_r"] },
    ophthalmic_trunk: { color: "artery", layer: 2, from: "side", pieces: ["ophthalmic_trunk_l", "ophthalmic_trunk_r"] },
    central_retinal: { color: "artery", layer: 2, from: "side", pieces: ["central_retinal_l", "central_retinal_r"] },
    ciliary_a: { color: "artery", layer: 2, from: "side", pieces: ["ciliary_a_l", "ciliary_a_r"] },
    lacrimal_a: { color: "artery", layer: 2, from: "side", pieces: ["lacrimal_a_l", "lacrimal_a_r"] },
    ethmoidal_a: { color: "artery", layer: 2, from: "side", pieces: ["ethmoidal_a_l", "ethmoidal_a_r"] },
    supraorbital_a: { color: "artery", layer: 2, pieces: ["supraorbital_a_l", "supraorbital_a_r"] },
    supratrochlear_a: { color: "artery", layer: 2, pieces: ["supratrochlear_a_l", "supratrochlear_a_r"] },
    facial_v_trunk: { color: "vein", layer: 1, pieces: ["facial_v_trunk_l", "facial_v_trunk_r"] },
    angular_v: { color: "vein", layer: 1, from: "inside", pieces: ["angular_v_l", "angular_v_r"] },
    labial_v: { color: "vein", layer: 1, pieces: ["labial_v_l", "labial_v_r"] },
    submental_v: { color: "vein", layer: 1, from: "chin", pieces: ["submental_v_l", "submental_v_r"] },
    retromandibular_v: { color: "vein", layer: 1, from: "side", pieces: ["retromandibular_v_l", "retromandibular_v_r"] },
    stemporal_v: { color: "vein", layer: 1, from: "side", pieces: ["stemporal_v_l", "stemporal_v_r"] },
    maxillary_v: { color: "vein", layer: 1, from: "side", pieces: ["maxillary_v_l", "maxillary_v_r"] },
    occipital_v: { color: "vein", layer: 1, from: "back", pieces: ["occipital_v_l", "occipital_v_r"] },
    post_auricular_v: { color: "vein", layer: 1, from: "side", pieces: ["post_auricular_v_l", "post_auricular_v_r"] },
    ophthalmic_v: { color: "vein", layer: 1, from: "side", pieces: ["ophthalmic_v_l", "ophthalmic_v_r"] },
    basilar: { color: "artery", layer: 2, from: "chin", pieces: ["basilar"] },
    pontine_branches: { color: "artery", layer: 2, from: "chin", pieces: ["pontine_branches_l", "pontine_branches_r"] },
    aca_trunk: { color: "artery", layer: 2, pieces: ["aca_trunk_l", "aca_trunk_r"] },
    pericallosal: { color: "artery", layer: 2, from: "side", pieces: ["pericallosal_l", "pericallosal_r"] },
    callosomarginal: { color: "artery", layer: 2, from: "side", pieces: ["callosomarginal_l", "callosomarginal_r"] },
    orbitofrontal_a: { color: "artery", layer: 2, from: "chin", pieces: ["orbitofrontal_a_l", "orbitofrontal_a_r"] },
    acom: { color: "artery", layer: 2, from: "chin", pieces: ["acom"] },
    mca_m1: { color: "artery", layer: 2, from: "chin", pieces: ["mca_m1_l", "mca_m1_r"] },
    mca_m2: { color: "artery", layer: 2, from: "side", pieces: ["mca_m2_r", "mca_m2_l"] },
    mca_m3: { color: "artery", layer: 2, from: "side", pieces: ["mca_m3_l", "mca_m3_r"] },
    mca_cortical: { color: "artery", layer: 2, from: "side", pieces: ["mca_cortical_l", "mca_cortical_r"] },
    striate: { color: "artery", layer: 2, from: "chin", pieces: ["striate_l", "striate_r"] },
    pca_trunk: { color: "artery", layer: 2, from: "chin", pieces: ["pca_trunk_l", "pca_trunk_r"] },
    pca_branches: { color: "artery", layer: 2, from: "back", pieces: ["pca_branches_l", "pca_branches_r"] },
    pcom: { color: "artery", layer: 2, from: "chin", pieces: ["pcom_l", "pcom_r"] },
    sca: { color: "artery", layer: 2, from: "chin", pieces: ["sca_l", "sca_r"] },
    aica: { color: "artery", layer: 2, from: "chin", pieces: ["aica_l", "aica_r"] },
    pica: { color: "artery", layer: 2, from: "back", pieces: ["pica_l", "pica_r"] },
    ant_spinal: { color: "artery", layer: 2, from: "chin", pieces: ["ant_spinal_l", "ant_spinal_r"] },
    sss: { color: "vein", layer: 1, from: "side", pieces: ["sss"] },
    iss: { color: "vein", layer: 1, from: "inside", pieces: ["iss"] },
    straight_sinus: { color: "vein", layer: 1, from: "back", pieces: ["straight_sinus"] },
    transverse_sinus: { color: "vein", layer: 1, from: "back", pieces: ["transverse_sinus_l", "transverse_sinus_r"] },
    sigmoid_sinus: { color: "vein", layer: 1, from: "side", pieces: ["sigmoid_sinus_l", "sigmoid_sinus_r"] },
    cavernous_sinus: { color: "vein", layer: 1, from: "side", pieces: ["cavernous_sinus_l", "cavernous_sinus_r"] },
    intercavernous: { color: "vein", layer: 1, from: "chin", pieces: ["intercavernous"] },
    petrosal_sinuses: { color: "vein", layer: 1, from: "side", pieces: ["petrosal_sinuses_l", "petrosal_sinuses_r"] },
    occipital_sinus: { color: "vein", layer: 1, from: "back", pieces: ["occipital_sinus"] },
    basilar_plexus: { color: "vein", layer: 1, from: "chin", pieces: ["basilar_plexus"] },
    brachiocephalic_trunk: { color: "artery", layer: 2, pieces: ["brachiocephalic_trunk"] },
    subclavian_a: { color: "artery", layer: 2, pieces: ["subclavian_a_l", "subclavian_a_r"] },
    thoracic_aorta: { color: "artery", layer: 2, pieces: ["thoracic_aorta"] },
    post_intercostal_a: { color: "artery", layer: 2, from: "back", pieces: ["post_intercostal_a_l", "post_intercostal_a_r"] },
    sup_phrenic_a: { color: "artery", layer: 2, pieces: ["sup_phrenic_a"] },
    int_thoracic_trunk: { color: "artery", layer: 2, pieces: ["int_thoracic_trunk_l", "int_thoracic_trunk_r"] },
    sup_epigastric_a: { color: "artery", layer: 2, pieces: ["sup_epigastric_a_l", "sup_epigastric_a_r"] },
    musculophrenic_a: { color: "artery", layer: 2, pieces: ["musculophrenic_a_l", "musculophrenic_a_r"] },
    brachiocephalic_v: { color: "vein", layer: 1, pieces: ["brachiocephalic_v_l", "brachiocephalic_v_r"] },
    subclavian_v: { color: "vein", layer: 1, pieces: ["subclavian_v_l", "subclavian_v_r"] },
    azygos_v: { color: "vein", layer: 1, from: "back", pieces: ["azygos_v"] },
    hemiazygos_v: { color: "vein", layer: 1, from: "back", pieces: ["hemiazygos_v"] },
    acc_hemiazygos_v: { color: "vein", layer: 1, from: "back", pieces: ["acc_hemiazygos_v"] },
    sup_intercostal_v: { color: "vein", layer: 1, from: "back", pieces: ["sup_intercostal_v_l", "sup_intercostal_v_r"] },
    subcostal_v: { color: "vein", layer: 1, from: "back", pieces: ["subcostal_v_l", "subcostal_v_r"] },
    asc_lumbar_v: { color: "vein", layer: 1, from: "back", pieces: ["asc_lumbar_v_l", "asc_lumbar_v_r"] },
    int_thoracic_v: { color: "vein", layer: 1, pieces: ["int_thoracic_v_l", "int_thoracic_v_r"] },
    sup_phrenic_v: { color: "vein", layer: 1, pieces: ["sup_phrenic_v"] },
    abdominal_aorta: { color: "artery", layer: 2, pieces: ["abdominal_aorta"] },
    celiac_trunk: { color: "artery", layer: 2, pieces: ["celiac_trunk"] },
    left_gastric: { color: "artery", layer: 2, pieces: ["left_gastric"] },
    splenic_a: { color: "artery", layer: 2, pieces: ["splenic_a"] },
    hepatic_a: { color: "artery", layer: 2, pieces: ["hepatic_a"] },
    gastroduodenal: { color: "artery", layer: 2, pieces: ["gastroduodenal"] },
    sma_trunk: { color: "artery", layer: 2, pieces: ["sma_trunk"] },
    ileocolic: { color: "artery", layer: 2, pieces: ["ileocolic"] },
    right_colic: { color: "artery", layer: 2, pieces: ["right_colic"] },
    middle_colic: { color: "artery", layer: 2, pieces: ["middle_colic"] },
    inf_pancreaticoduodenal: { color: "artery", layer: 2, pieces: ["inf_pancreaticoduodenal"] },
    ima_trunk: { color: "artery", layer: 2, pieces: ["ima_trunk"] },
    left_colic: { color: "artery", layer: 2, pieces: ["left_colic"] },
    sigmoid_a: { color: "artery", layer: 2, pieces: ["sigmoid_a"] },
    sup_rectal: { color: "artery", layer: 2, pieces: ["sup_rectal"] },
    marginal_a: { color: "artery", layer: 2, pieces: ["marginal_a"] },
    renal_a_trunk: { color: "artery", layer: 2, pieces: ["renal_a_trunk_l", "renal_a_trunk_r"] },
    renal_divisions: { color: "artery", layer: 2, pieces: ["renal_divisions_l", "renal_divisions_r"] },
    intrarenal_a: { color: "artery", layer: 2, pieces: ["intrarenal_a_l", "intrarenal_a_r"] },
    gonadal_a: { color: "artery", layer: 2, pieces: ["gonadal_a_l", "gonadal_a_r"] },
    inf_suprarenal: { color: "artery", layer: 2, pieces: ["inf_suprarenal_l", "inf_suprarenal_r"] },
    inf_phrenic_a: { color: "artery", layer: 2, pieces: ["inf_phrenic_a"] },
    lumbar_a: { color: "artery", layer: 2, from: "back", pieces: ["lumbar_a_l", "lumbar_a_r"] },
    renal_v: { color: "vein", layer: 1, pieces: ["renal_v_l", "renal_v_r"] },
    intrarenal_v: { color: "vein", layer: 1, pieces: ["intrarenal_v_l", "intrarenal_v_r"] },
    hepatic_v: { color: "vein", layer: 1, pieces: ["hepatic_v"] },
    gonadal_v: { color: "vein", layer: 1, pieces: ["gonadal_v_l", "gonadal_v_r"] },
    lumbar_v: { color: "vein", layer: 1, from: "back", pieces: ["lumbar_v_l", "lumbar_v_r"] },
    portal_v: { color: "portal", layer: 1, pieces: ["portal_v"] },
    smv: { color: "portal", layer: 1, pieces: ["smv"] },
    splenic_v: { color: "portal", layer: 1, pieces: ["splenic_v"] },
    imv: { color: "portal", layer: 1, pieces: ["imv"] },
    portal_tribs: { color: "portal", layer: 1, pieces: ["portal_tribs"] },
    common_iliac_a: { color: "artery", layer: 2, pieces: ["common_iliac_a_l", "common_iliac_a_r"] },
    external_iliac_a: { color: "artery", layer: 2, pieces: ["external_iliac_a_l", "external_iliac_a_r"] },
    int_iliac_trunk: { color: "artery", layer: 2, pieces: ["int_iliac_trunk_l", "int_iliac_trunk_r"] },
    sup_gluteal_a: { color: "artery", layer: 2, from: "back", pieces: ["sup_gluteal_a_l", "sup_gluteal_a_r"] },
    inf_gluteal_a: { color: "artery", layer: 2, from: "back", pieces: ["inf_gluteal_a_l", "inf_gluteal_a_r"] },
    obturator_a: { color: "artery", layer: 2, pieces: ["obturator_a_l", "obturator_a_r"] },
    int_pudendal_a: { color: "artery", layer: 2, from: "back", pieces: ["int_pudendal_a_l", "int_pudendal_a_r"] },
    iliolumbar_a: { color: "artery", layer: 2, from: "back", pieces: ["iliolumbar_a_l", "iliolumbar_a_r"] },
    penile_a: { color: "artery", layer: 2, pieces: ["penile_a_l", "penile_a_r"] },
    inf_epigastric_a: { color: "artery", layer: 2, pieces: ["inf_epigastric_a_l", "inf_epigastric_a_r"] },
    median_sacral: { color: "artery", layer: 2, from: "back", pieces: ["median_sacral"] },
    common_iliac_v: { color: "vein", layer: 1, pieces: ["common_iliac_v_l", "common_iliac_v_r"] },
    external_iliac_v: { color: "vein", layer: 1, pieces: ["external_iliac_v_l", "external_iliac_v_r"] },
    int_iliac_v_trunk: { color: "vein", layer: 1, from: "back", pieces: ["int_iliac_v_trunk_l", "int_iliac_v_trunk_r"] },
    gluteal_v: { color: "vein", layer: 1, from: "back", pieces: ["gluteal_v_l", "gluteal_v_r"] },
    int_pudendal_v: { color: "vein", layer: 1, from: "back", pieces: ["int_pudendal_v_l", "int_pudendal_v_r"] },
    lateral_sacral_v: { color: "vein", layer: 1, pieces: ["lateral_sacral_v_l", "lateral_sacral_v_r"] },
    iliolumbar_v: { color: "vein", layer: 1, from: "back", pieces: ["iliolumbar_v_l", "iliolumbar_v_r"] },
    penile_v: { color: "vein", layer: 1, pieces: ["penile_v"] },
    inf_epigastric_v: { color: "vein", layer: 1, pieces: ["inf_epigastric_v_l", "inf_epigastric_v_r"] },
    axillary_trunk: { color: "artery", layer: 2, pieces: ["axillary_trunk_l", "axillary_trunk_r"] },
    thoracoacromial: { color: "artery", layer: 2, pieces: ["thoracoacromial_l", "thoracoacromial_r"] },
    lateral_thoracic_a: { color: "artery", layer: 2, pieces: ["lateral_thoracic_a_l", "lateral_thoracic_a_r"] },
    subscapular_a: { color: "artery", layer: 2, from: "back", pieces: ["subscapular_a_l", "subscapular_a_r"] },
    circumflex_humeral: { color: "artery", layer: 2, pieces: ["circumflex_humeral_l", "circumflex_humeral_r"] },
    suprascapular_a: { color: "artery", layer: 2, from: "back", pieces: ["suprascapular_a_l", "suprascapular_a_r"] },
    brachial_trunk: { color: "artery", layer: 2, pieces: ["brachial_trunk_l", "brachial_trunk_r"] },
    deep_brachial: { color: "artery", layer: 2, from: "back", pieces: ["deep_brachial_l", "deep_brachial_r"] },
    collateral_a: { color: "artery", layer: 2, pieces: ["collateral_a_l", "collateral_a_r"] },
    cephalic_v: { color: "vein", layer: 1, pieces: ["cephalic_v_l", "cephalic_v_r"] },
    basilic_v: { color: "vein", layer: 1, from: "inside", pieces: ["basilic_v_l", "basilic_v_r"] },
    median_cubital: { color: "vein", layer: 1, pieces: ["median_cubital_l", "median_cubital_r"] },
    axillary_v: { color: "vein", layer: 1, pieces: ["axillary_v_l", "axillary_v_r"] },
    brachial_v: { color: "vein", layer: 1, pieces: ["brachial_v_l", "brachial_v_r"] },
    circumflex_humeral_v: { color: "vein", layer: 1, pieces: ["circumflex_humeral_v_l", "circumflex_humeral_v_r"] },
    subscapular_v: { color: "vein", layer: 1, from: "back", pieces: ["subscapular_v_l", "subscapular_v_r"] },
    lateral_thoracic_v: { color: "vein", layer: 1, pieces: ["lateral_thoracic_v_l", "lateral_thoracic_v_r"] },
    suprascapular_v: { color: "vein", layer: 1, from: "back", pieces: ["suprascapular_v_l", "suprascapular_v_r"] },
    radial_trunk: { color: "artery", layer: 2, pieces: ["radial_trunk_l", "radial_trunk_r"] },
    palmar_carpal_r: { color: "artery", layer: 2, pieces: ["palmar_carpal_r_l", "palmar_carpal_r_r"] },
    dorsal_carpal_arch: { color: "artery", layer: 2, from: "back", pieces: ["dorsal_carpal_arch_l", "dorsal_carpal_arch_r"] },
    deep_palmar_arch: { color: "artery", layer: 2, pieces: ["deep_palmar_arch_l", "deep_palmar_arch_r"] },
    ulnar_trunk: { color: "artery", layer: 2, pieces: ["ulnar_trunk_l", "ulnar_trunk_r"] },
    ulnar_recurrent: { color: "artery", layer: 2, pieces: ["ulnar_recurrent_l", "ulnar_recurrent_r"] },
    common_interosseous: { color: "artery", layer: 2, pieces: ["common_interosseous_l", "common_interosseous_r"] },
    post_interosseous: { color: "artery", layer: 2, from: "back", pieces: ["post_interosseous_l", "post_interosseous_r"] },
    dorsal_carpal_u: { color: "artery", layer: 2, from: "back", pieces: ["dorsal_carpal_u_l", "dorsal_carpal_u_r"] },
    superficial_palmar_arch: { color: "artery", layer: 2, pieces: ["superficial_palmar_arch_l", "superficial_palmar_arch_r"] },
    digital_a_hand: { color: "artery", layer: 2, pieces: ["digital_a_hand_l", "digital_a_hand_r"] },
    forearm_deep_v: { color: "vein", layer: 1, pieces: ["forearm_deep_v_l", "forearm_deep_v_r"] },
    median_antebrachial_v: { color: "vein", layer: 1, pieces: ["median_antebrachial_v_l", "median_antebrachial_v_r"] },
    dorsal_venous_network: { color: "vein", layer: 1, from: "back", pieces: ["dorsal_venous_network_l", "dorsal_venous_network_r"] },
    palmar_venous: { color: "vein", layer: 1, pieces: ["palmar_venous_l", "palmar_venous_r"] },
    femoral_trunk: { color: "artery", layer: 2, pieces: ["femoral_trunk_l", "femoral_trunk_r"] },
    deep_femoral: { color: "artery", layer: 2, pieces: ["deep_femoral_l", "deep_femoral_r"] },
    circumflex_femoral: { color: "artery", layer: 2, pieces: ["circumflex_femoral_l", "circumflex_femoral_r"] },
    perforating_a: { color: "artery", layer: 2, from: "back", pieces: ["perforating_a_l", "perforating_a_r"] },
    superficial_femoral_br: { color: "artery", layer: 2, pieces: ["superficial_femoral_br_l", "superficial_femoral_br_r"] },
    femoral_v: { color: "vein", layer: 1, pieces: ["femoral_v_l", "femoral_v_r"] },
    deep_femoral_v: { color: "vein", layer: 1, pieces: ["deep_femoral_v_l", "deep_femoral_v_r"] },
    great_saphenous: { color: "vein", layer: 1, from: "inside", pieces: ["great_saphenous_l", "great_saphenous_r"] },
    circumflex_femoral_v: { color: "vein", layer: 1, pieces: ["circumflex_femoral_v_l", "circumflex_femoral_v_r"] },
    external_pudendal_v: { color: "vein", layer: 1, pieces: ["external_pudendal_v_l", "external_pudendal_v_r"] },
    superficial_epigastric_v: { color: "vein", layer: 1, pieces: ["superficial_epigastric_v_l", "superficial_epigastric_v_r"] },
    perforating_v: { color: "vein", layer: 1, from: "inside", pieces: ["perforating_v_l", "perforating_v_r"] },
    popliteal_a: { color: "artery", layer: 2, from: "back", pieces: ["popliteal_a_l", "popliteal_a_r"] },
    genicular_a: { color: "artery", layer: 2, from: "back", pieces: ["genicular_a_l", "genicular_a_r"] },
    anterior_tibial: { color: "artery", layer: 2, pieces: ["anterior_tibial_l", "anterior_tibial_r"] },
    post_tibial_trunk: { color: "artery", layer: 2, from: "back", pieces: ["post_tibial_trunk_l", "post_tibial_trunk_r"] },
    calcaneal_pt: { color: "artery", layer: 2, from: "back", pieces: ["calcaneal_pt_l", "calcaneal_pt_r"] },
    fibular_a: { color: "artery", layer: 2, from: "back", pieces: ["fibular_a_l", "fibular_a_r"] },
    dp_trunk: { color: "artery", layer: 2, from: "top", pieces: ["dp_trunk_l", "dp_trunk_r"] },
    lateral_tarsal: { color: "artery", layer: 2, from: "top", pieces: ["lateral_tarsal_l", "lateral_tarsal_r"] },
    arcuate_a: { color: "artery", layer: 2, from: "top", pieces: ["arcuate_a_l", "arcuate_a_r"] },
    deep_plantar_a: { color: "artery", layer: 2, from: "top", pieces: ["deep_plantar_a_l", "deep_plantar_a_r"] },
    medial_plantar_a: { color: "artery", layer: 2, from: "sole", pieces: ["medial_plantar_a_l", "medial_plantar_a_r"] },
    lateral_plantar_a: { color: "artery", layer: 2, from: "sole", pieces: ["lateral_plantar_a_l", "lateral_plantar_a_r"] },
    plantar_arch: { color: "artery", layer: 2, from: "sole", pieces: ["plantar_arch_l", "plantar_arch_r"] },
    popliteal_v: { color: "vein", layer: 1, from: "back", pieces: ["popliteal_v_l", "popliteal_v_r"] },
    small_saphenous: { color: "vein", layer: 1, from: "back", pieces: ["small_saphenous_l", "small_saphenous_r"] },
    deep_leg_v: { color: "vein", layer: 1, from: "back", pieces: ["deep_leg_v_l", "deep_leg_v_r"] },
    genicular_v: { color: "vein", layer: 1, from: "back", pieces: ["genicular_v_l", "genicular_v_r"] },
    dorsal_venous_arch: { color: "vein", layer: 1, from: "top", pieces: ["dorsal_venous_arch_l", "dorsal_venous_arch_r"] },
    plantar_v: { color: "vein", layer: 1, from: "sole", pieces: ["plantar_v_l", "plantar_v_r"] }
  },

  easy: ["lca_main", "lad", "cx", "rca", "coronary_sinus", "great_cardiac_v", "middle_cardiac_v", "inf_lv_v",
    "segmental_pa_l", "segmental_pa_r", "segmental_pv_l", "segmental_pv_r", "ext_carotid_l", "ext_carotid_r",
    "int_carotid_l", "int_carotid_r", "vertebral_a_l", "vertebral_a_r", "asc_pharyngeal_l", "asc_pharyngeal_r",
    "thyrocervical_trunk_l", "thyrocervical_trunk_r", "inferior_thyroid_l", "inferior_thyroid_r", "transverse_cervical_l",
    "transverse_cervical_r", "costocervical_l", "costocervical_r", "int_jugular_l", "int_jugular_r", "ext_jugular_l",
    "ext_jugular_r", "ant_jugular_l", "ant_jugular_r", "vertebral_v_l", "vertebral_v_r", "sup_thyroid_v_l",
    "sup_thyroid_v_r", "lingual_v_l", "lingual_v_r", "facial_a_trunk_l", "facial_a_trunk_r", "labial_a_l",
    "labial_a_r", "angular_a_l", "angular_a_r", "submental_a_l", "submental_a_r", "stemporal_trunk_l", "stemporal_trunk_r",
    "frontal_branch_l", "frontal_branch_r", "transverse_facial_l", "transverse_facial_r", "occipital_a_l",
    "occipital_a_r", "maxillary_trunk_l", "maxillary_trunk_r", "inferior_alveolar_l", "inferior_alveolar_r",
    "deep_temporal_l", "deep_temporal_r", "buccal_a_l", "buccal_a_r", "post_sup_alveolar_l", "post_sup_alveolar_r",
    "infraorbital_l", "infraorbital_r", "palatine_a_l", "palatine_a_r", "sphenopalatine_l", "sphenopalatine_r",
    "pterygoid_canal_a_l", "pterygoid_canal_a_r", "middle_meningeal_l", "middle_meningeal_r", "ophthalmic_trunk_l",
    "ophthalmic_trunk_r", "central_retinal_l", "central_retinal_r", "ciliary_a_l", "ciliary_a_r", "lacrimal_a_l",
    "lacrimal_a_r", "ethmoidal_a_l", "ethmoidal_a_r", "supraorbital_a_l", "supraorbital_a_r", "supratrochlear_a_l",
    "supratrochlear_a_r", "facial_v_trunk_l", "facial_v_trunk_r", "angular_v_l", "angular_v_r", "labial_v_l",
    "labial_v_r", "submental_v_l", "submental_v_r", "retromandibular_v_l", "retromandibular_v_r", "stemporal_v_l",
    "stemporal_v_r", "maxillary_v_l", "maxillary_v_r", "occipital_v_l", "occipital_v_r", "post_auricular_v_l",
    "post_auricular_v_r", "ophthalmic_v_l", "ophthalmic_v_r", "basilar", "pontine_branches_l", "pontine_branches_r",
    "aca_trunk_l", "aca_trunk_r", "pericallosal_l", "pericallosal_r", "callosomarginal_l", "callosomarginal_r",
    "orbitofrontal_a_l", "orbitofrontal_a_r", "mca_m1_l", "mca_m1_r", "mca_m2_r", "mca_m2_l", "mca_m3_l",
    "mca_m3_r", "mca_cortical_l", "mca_cortical_r", "striate_l", "striate_r", "pca_trunk_l", "pca_trunk_r",
    "pca_branches_l", "pca_branches_r", "pcom_l", "pcom_r", "sca_l", "sca_r", "aica_l", "aica_r", "pica_l",
    "pica_r", "ant_spinal_l", "ant_spinal_r", "sss", "iss", "straight_sinus", "transverse_sinus_l", "transverse_sinus_r",
    "sigmoid_sinus_l", "sigmoid_sinus_r", "intercavernous", "petrosal_sinuses_l", "petrosal_sinuses_r", "occipital_sinus",
    "subclavian_a_l", "post_intercostal_a_l", "post_intercostal_a_r", "sup_phrenic_a", "int_thoracic_trunk_l",
    "int_thoracic_trunk_r", "sup_epigastric_a_l", "sup_epigastric_a_r", "musculophrenic_a_l", "musculophrenic_a_r",
    "hemiazygos_v", "acc_hemiazygos_v", "sup_intercostal_v_l", "sup_intercostal_v_r", "subcostal_v_l", "subcostal_v_r",
    "asc_lumbar_v_l", "asc_lumbar_v_r", "int_thoracic_v_l", "int_thoracic_v_r", "sup_phrenic_v", "left_gastric",
    "splenic_a", "hepatic_a", "gastroduodenal", "sma_trunk", "ileocolic", "right_colic", "middle_colic", "inf_pancreaticoduodenal",
    "ima_trunk", "left_colic", "sigmoid_a", "sup_rectal", "marginal_a", "renal_divisions_l", "renal_divisions_r",
    "intrarenal_a_l", "intrarenal_a_r", "gonadal_a_l", "gonadal_a_r", "inf_suprarenal_l", "inf_suprarenal_r",
    "inf_phrenic_a", "lumbar_a_l", "lumbar_a_r", "intrarenal_v_l", "intrarenal_v_r", "gonadal_v_l", "gonadal_v_r",
    "lumbar_v_l", "lumbar_v_r", "portal_v", "smv", "splenic_v", "imv", "portal_tribs", "int_iliac_trunk_l",
    "int_iliac_trunk_r", "sup_gluteal_a_l", "sup_gluteal_a_r", "inf_gluteal_a_l", "inf_gluteal_a_r", "obturator_a_l",
    "obturator_a_r", "int_pudendal_a_l", "int_pudendal_a_r", "iliolumbar_a_l", "iliolumbar_a_r", "penile_a_l",
    "penile_a_r", "inf_epigastric_a_l", "inf_epigastric_a_r", "median_sacral", "gluteal_v_l", "gluteal_v_r",
    "int_pudendal_v_l", "int_pudendal_v_r", "lateral_sacral_v_l", "lateral_sacral_v_r", "iliolumbar_v_l",
    "iliolumbar_v_r", "penile_v", "inf_epigastric_v_l", "inf_epigastric_v_r", "axillary_trunk_l", "axillary_trunk_r",
    "thoracoacromial_l", "thoracoacromial_r", "lateral_thoracic_a_l", "lateral_thoracic_a_r", "subscapular_a_l",
    "subscapular_a_r", "circumflex_humeral_l", "circumflex_humeral_r", "suprascapular_a_l", "suprascapular_a_r",
    "brachial_trunk_l", "brachial_trunk_r", "deep_brachial_l", "deep_brachial_r", "collateral_a_l", "collateral_a_r",
    "cephalic_v_l", "cephalic_v_r", "basilic_v_l", "basilic_v_r", "median_cubital_l", "median_cubital_r",
    "brachial_v_l", "brachial_v_r", "circumflex_humeral_v_l", "circumflex_humeral_v_r", "subscapular_v_l",
    "subscapular_v_r", "lateral_thoracic_v_l", "lateral_thoracic_v_r", "suprascapular_v_l", "suprascapular_v_r",
    "radial_trunk_l", "radial_trunk_r", "palmar_carpal_r_l", "palmar_carpal_r_r", "dorsal_carpal_arch_l",
    "dorsal_carpal_arch_r", "deep_palmar_arch_l", "deep_palmar_arch_r", "ulnar_trunk_l", "ulnar_trunk_r",
    "ulnar_recurrent_l", "ulnar_recurrent_r", "common_interosseous_l", "common_interosseous_r", "post_interosseous_l",
    "post_interosseous_r", "dorsal_carpal_u_l", "dorsal_carpal_u_r", "superficial_palmar_arch_l", "superficial_palmar_arch_r",
    "digital_a_hand_l", "digital_a_hand_r", "forearm_deep_v_l", "forearm_deep_v_r", "median_antebrachial_v_l",
    "median_antebrachial_v_r", "dorsal_venous_network_l", "dorsal_venous_network_r", "palmar_venous_l", "palmar_venous_r",
    "deep_femoral_l", "deep_femoral_r", "circumflex_femoral_l", "circumflex_femoral_r", "perforating_a_l",
    "perforating_a_r", "superficial_femoral_br_l", "superficial_femoral_br_r", "deep_femoral_v_l", "deep_femoral_v_r",
    "great_saphenous_l", "great_saphenous_r", "circumflex_femoral_v_l", "circumflex_femoral_v_r", "external_pudendal_v_l",
    "external_pudendal_v_r", "superficial_epigastric_v_l", "superficial_epigastric_v_r", "perforating_v_l",
    "perforating_v_r", "genicular_a_l", "genicular_a_r", "anterior_tibial_l", "anterior_tibial_r", "post_tibial_trunk_l",
    "post_tibial_trunk_r", "calcaneal_pt_l", "calcaneal_pt_r", "fibular_a_l", "fibular_a_r", "dp_trunk_l",
    "dp_trunk_r", "lateral_tarsal_l", "lateral_tarsal_r", "arcuate_a_l", "arcuate_a_r", "deep_plantar_a_l",
    "deep_plantar_a_r", "medial_plantar_a_l", "medial_plantar_a_r", "lateral_plantar_a_l", "lateral_plantar_a_r",
    "plantar_arch_l", "plantar_arch_r", "small_saphenous_l", "small_saphenous_r", "deep_leg_v_l", "deep_leg_v_r",
    "genicular_v_l", "genicular_v_r", "dorsal_venous_arch_l", "dorsal_venous_arch_r", "plantar_v_l", "plantar_v_r"],

  around: {
    b_parietal_bone_r: "brain face neck",
    b_parietal_bone_l: "brain face neck",
    b_frontal_bone: "brain face neck",
    b_occipital_bone: "brain face neck",
    b_sphenoid_bone: "brain face neck",
    b_temporal_bone_r: "brain face neck",
    b_ethmoid_bone: "brain face neck",
    b_inferior_nasal_concha_bone_r: "brain face neck",
    b_lacrimal_bone_r: "brain face",
    b_nasal_bone_r: "brain face",
    b_maxilla_r: "brain face neck",
    b_palatine_bone_r: "brain face neck",
    b_zygomatic_bone_r: "brain face neck",
    b_mandible: "brain face neck",
    b_hyoid_bone: "face neck",
    b_malleus_r: "brain face neck",
    b_incus_r: "brain face neck",
    b_stapes_r: "brain face neck",
    b_atlas_c1: "brain face neck",
    b_vertebra_c6: "neck",
    b_vertebra_c3: "face neck",
    b_vertebra_c5: "face neck",
    b_vertebra_c7: "chest great neck shoulder",
    b_vertebra_c4: "face neck",
    b_vertebra_t2: "chest great neck shoulder",
    b_vertebra_t3: "chest great neck shoulder",
    b_vertebra_t4: "chest great neck shoulder",
    b_vertebra_t5: "chambers chest great neck shoulder",
    b_vertebra_t6: "chambers chest great neck",
    b_vertebra_t7: "abdomen chambers chest coronary great neck",
    b_vertebra_t9: "abdomen chambers chest coronary great neck valves",
    b_vertebra_t10: "abdomen chambers chest coronary great",
    b_vertebra_t11: "abdomen chest great",
    b_vertebra_t12: "abdomen chest great",
    b_vertebra_t8: "abdomen chambers chest coronary great neck valves",
    b_vertebra_t1: "chest great neck shoulder",
    b_vertebra_l1: "abdomen chest great pelvis",
    b_vertebra_l2: "abdomen chest great pelvis",
    b_vertebra_l4: "abdomen chest great pelvis",
    b_vertebra_l5: "abdomen chest pelvis",
    b_vertebra_l3: "abdomen chest great pelvis",
    b_coccyx: "abdomen pelvis thigh",
    b_fifth_rib_r: "abdomen chambers chest coronary great neck shoulder valves",
    b_first_rib_r: "chest great neck shoulder",
    b_fourth_rib_r: "abdomen chambers chest coronary great neck shoulder valves",
    b_second_rib_r: "chambers chest coronary great neck shoulder",
    b_seventh_rib_r: "abdomen chambers chest coronary great neck shoulder valves",
    b_sixth_rib_r: "abdomen chambers chest coronary great neck shoulder valves",
    b_third_rib_r: "chambers chest coronary great neck shoulder valves",
    b_eleventh_rib_r: "abdomen chest great pelvis shoulder",
    b_twelfth_rib_r: "abdomen chest",
    b_eighth_rib_r: "abdomen chambers chest coronary great neck shoulder valves",
    b_ninth_rib_r: "abdomen chambers chest coronary great neck pelvis shoulder valves",
    b_tenth_rib_r: "abdomen chambers chest coronary great pelvis shoulder",
    b_manubrium_of_sternum: "chambers chest great neck",
    b_xiphoid_process: "chambers chest coronary great",
    b_body_of_sternum: "abdomen chambers chest coronary great valves",
    b_clavicle_r: "chest great neck shoulder",
    b_humerus_r: "chest forearm shoulder",
    b_patella_r: "lowerleg thigh",
    b_talus_r: "lowerleg thigh",
    b_calcaneus_r: "lowerleg thigh",
    b_navicular_bone_r: "lowerleg thigh",
    b_cuboid_bone_r: "lowerleg thigh",
    b_intermediate_cuneiform_bone_r: "lowerleg thigh",
    b_lateral_cuneiform_bone_r: "lowerleg thigh",
    b_medial_cuneiform_bone_r: "lowerleg thigh",
    b_first_metatarsal_bone_r: "lowerleg thigh",
    b_fifth_metatarsal_bone_r: "lowerleg",
    b_second_metatarsal_bone_r: "lowerleg thigh",
    b_third_metatarsal_bone_r: "lowerleg",
    b_fourth_metatarsal_bone_r: "lowerleg",
    b_distal_phalanx_of_fifth_finger_of_foot_r: "lowerleg",
    b_distal_phalanx_of_first_finger_of_foot_r: "lowerleg",
    b_distal_phalanx_of_fourth_finger_of_foot_r: "lowerleg",
    b_distal_phalanx_of_second_finger_of_foot_r: "lowerleg",
    b_distal_phalanx_of_third_finger_of_foot_r: "lowerleg",
    b_middle_phalanx_of_second_finger_of_foot_r: "lowerleg",
    b_middle_phalanx_of_third_finger_of_foot_r: "lowerleg",
    b_middle_phalanx_of_fourth_finger_of_foot_r: "lowerleg",
    b_middle_phalanx_of_fifth_finger_of_foot_r: "lowerleg",
    b_proximal_phalanx_of_first_finger_of_foot_r: "lowerleg",
    b_proximal_phalanx_of_second_finger_of_foot_r: "lowerleg",
    b_proximal_phalanx_of_third_finger_of_foot_r: "lowerleg",
    b_proximal_phalanx_of_fourth_finger_of_foot_r: "lowerleg",
    b_proximal_phalanx_of_fifth_finger_of_foot_r: "lowerleg",
    b_sesamoid_bones_of_foot_r: "lowerleg",
    b_distal_phalanx_of_first_finger_of_hand_r: "forearm",
    b_distal_phalanx_of_second_finger_of_hand_r: "forearm",
    b_distal_phalanx_of_third_finger_of_hand_r: "forearm",
    b_distal_phalanx_of_fourth_finger_of_hand_r: "forearm",
    b_distal_phalanx_of_fifth_finger_of_hand_r: "forearm",
    b_middle_phalanx_of_second_finger_of_hand_r: "forearm",
    b_middle_phalanx_of_third_finger_of_hand_r: "forearm",
    b_middle_phalanx_of_fourth_finger_of_hand_r: "forearm",
    b_middle_phalanx_of_fifth_finger_of_hand_r: "forearm",
    b_proximal_phalanx_of_first_finger_of_hand_r: "forearm",
    b_proximal_phalanx_of_second_finger_of_hand_r: "forearm",
    b_proximal_phalanx_of_third_finger_of_hand_r: "forearm",
    b_proximal_phalanx_of_fourth_finger_of_hand_r: "forearm",
    b_proximal_phalanx_of_fifth_finger_of_hand_r: "forearm",
    b_first_metacarpal_bone_r: "forearm shoulder",
    b_second_metacarpal_bone_r: "forearm shoulder",
    b_third_metacarpal_bone_r: "forearm shoulder",
    b_fourth_metacarpal_bone_r: "forearm shoulder",
    b_fifth_metacarpal_bone_r: "forearm shoulder",
    b_capitate_bone_r: "forearm shoulder",
    b_hamate_bone_r: "forearm shoulder",
    b_lunate_bone_r: "forearm shoulder",
    b_pisiform_bone_r: "forearm shoulder",
    b_scaphoid_bone_r: "forearm shoulder",
    b_trapezium_bone_r: "forearm shoulder",
    b_trapezoid_bone_r: "forearm shoulder",
    b_triquetrum_bone_r: "forearm shoulder",
    b_axis_c2: "brain face neck",
    b_scapula_r: "abdomen chest great neck shoulder",
    b_radius_r: "forearm shoulder",
    b_ulna_r: "forearm shoulder",
    b_femur_r: "abdomen lowerleg pelvis shoulder thigh",
    b_hip_bone_r: "abdomen chest pelvis shoulder thigh",
    b_tibia_r: "lowerleg thigh",
    b_fibula_r: "lowerleg",
    b_sacrum: "abdomen chest pelvis thigh",
    b_temporal_bone_l: "brain face neck",
    b_inferior_nasal_concha_bone_l: "brain face neck",
    b_lacrimal_bone_l: "brain face",
    b_nasal_bone_l: "brain face",
    b_vomer: "brain face neck",
    b_maxilla_l: "brain face neck",
    b_palatine_bone_l: "brain face neck",
    b_zygomatic_bone_l: "brain face neck",
    b_malleus_l: "brain face neck",
    b_incus_l: "brain face neck",
    b_stapes_l: "brain face neck",
    b_fifth_rib_l: "abdomen chambers chest coronary great neck shoulder valves",
    b_first_rib_l: "chest great neck shoulder",
    b_fourth_rib_l: "abdomen chambers chest coronary great neck shoulder valves",
    b_second_rib_l: "chambers chest coronary great neck shoulder valves",
    b_seventh_rib_l: "abdomen chambers chest coronary great neck shoulder valves",
    b_sixth_rib_l: "abdomen chambers chest coronary great neck shoulder valves",
    b_third_rib_l: "chambers chest coronary great neck shoulder valves",
    b_eleventh_rib_l: "abdomen chest great pelvis shoulder",
    b_twelfth_rib_l: "abdomen chest",
    b_ninth_rib_l: "abdomen chambers chest coronary great neck pelvis shoulder valves",
    b_tenth_rib_l: "abdomen chambers chest coronary great pelvis shoulder",
    b_clavicle_l: "chest great neck shoulder",
    b_humerus_l: "chest forearm shoulder",
    b_patella_l: "lowerleg thigh",
    b_talus_l: "lowerleg thigh",
    b_calcaneus_l: "lowerleg thigh",
    b_navicular_bone_l: "lowerleg thigh",
    b_cuboid_bone_l: "lowerleg thigh",
    b_intermediate_cuneiform_bone_l: "lowerleg thigh",
    b_lateral_cuneiform_bone_l: "lowerleg thigh",
    b_medial_cuneiform_bone_l: "lowerleg thigh",
    b_first_metatarsal_bone_l: "lowerleg thigh",
    b_fifth_metatarsal_bone_l: "lowerleg",
    b_second_metatarsal_bone_l: "lowerleg thigh",
    b_third_metatarsal_bone_l: "lowerleg",
    b_fourth_metatarsal_bone_l: "lowerleg",
    b_distal_phalanx_of_fifth_finger_of_foot_l: "lowerleg",
    b_distal_phalanx_of_first_finger_of_foot_l: "lowerleg",
    b_distal_phalanx_of_fourth_finger_of_foot_l: "lowerleg",
    b_distal_phalanx_of_second_finger_of_foot_l: "lowerleg",
    b_distal_phalanx_of_third_finger_of_foot_l: "lowerleg",
    b_middle_phalanx_of_second_finger_of_foot_l: "lowerleg",
    b_middle_phalanx_of_third_finger_of_foot_l: "lowerleg",
    b_middle_phalanx_of_fourth_finger_of_foot_l: "lowerleg",
    b_middle_phalanx_of_fifth_finger_of_foot_l: "lowerleg",
    b_proximal_phalanx_of_first_finger_of_foot_l: "lowerleg",
    b_proximal_phalanx_of_second_finger_of_foot_l: "lowerleg",
    b_proximal_phalanx_of_third_finger_of_foot_l: "lowerleg",
    b_proximal_phalanx_of_fourth_finger_of_foot_l: "lowerleg",
    b_proximal_phalanx_of_fifth_finger_of_foot_l: "lowerleg",
    b_sesamoid_bones_of_foot_l: "lowerleg",
    b_distal_phalanx_of_first_finger_of_hand_l: "forearm",
    b_distal_phalanx_of_second_finger_of_hand_l: "forearm",
    b_distal_phalanx_of_third_finger_of_hand_l: "forearm",
    b_distal_phalanx_of_fourth_finger_of_hand_l: "forearm",
    b_distal_phalanx_of_fifth_finger_of_hand_l: "forearm",
    b_middle_phalanx_of_second_finger_of_hand_l: "forearm",
    b_middle_phalanx_of_third_finger_of_hand_l: "forearm",
    b_middle_phalanx_of_fourth_finger_of_hand_l: "forearm",
    b_middle_phalanx_of_fifth_finger_of_hand_l: "forearm",
    b_proximal_phalanx_of_first_finger_of_hand_l: "forearm",
    b_proximal_phalanx_of_second_finger_of_hand_l: "forearm",
    b_proximal_phalanx_of_third_finger_of_hand_l: "forearm",
    b_proximal_phalanx_of_fourth_finger_of_hand_l: "forearm",
    b_proximal_phalanx_of_fifth_finger_of_hand_l: "forearm",
    b_first_metacarpal_bone_l: "forearm shoulder",
    b_second_metacarpal_bone_l: "forearm shoulder",
    b_third_metacarpal_bone_l: "forearm shoulder",
    b_fourth_metacarpal_bone_l: "forearm shoulder",
    b_fifth_metacarpal_bone_l: "forearm shoulder",
    b_capitate_bone_l: "forearm shoulder",
    b_hamate_bone_l: "forearm shoulder",
    b_lunate_bone_l: "forearm shoulder",
    b_pisiform_bone_l: "forearm shoulder",
    b_scaphoid_bone_l: "forearm shoulder",
    b_trapezium_bone_l: "forearm shoulder",
    b_trapezoid_bone_l: "forearm shoulder",
    b_triquetrum_bone_l: "forearm shoulder",
    b_scapula_l: "chambers chest coronary great neck shoulder valves",
    b_radius_l: "forearm shoulder",
    b_ulna_l: "forearm shoulder",
    b_femur_l: "abdomen lowerleg pelvis shoulder thigh",
    b_hip_bone_l: "abdomen chest pelvis shoulder thigh",
    b_tibia_l: "lowerleg thigh",
    b_fibula_l: "lowerleg",
    b_eighth_rib_l: "abdomen chambers chest coronary great neck shoulder valves",
    brain: "brain face neck",
    t_lower_canine_l: "brain face neck",
    t_lower_canine_r: "brain face neck",
    t_lower_first_molar_tooth_l: "brain face neck",
    t_lower_first_molar_tooth_r: "brain face neck",
    t_lower_first_premolar_l: "brain face neck",
    t_lower_first_premolar_r: "brain face neck",
    t_lower_lateral_incisor_l: "brain face neck",
    t_lower_lateral_incisor_r: "brain face neck",
    t_lower_medial_incisor_l: "brain face neck",
    t_lower_medial_incisor_r: "brain face neck",
    t_lower_second_molar_tooth_l: "brain face neck",
    t_lower_second_molar_tooth_r: "brain face neck",
    t_lower_second_premolar_l: "brain face neck",
    t_lower_second_premolar_r: "brain face neck",
    t_upper_canine_l: "brain face neck",
    t_upper_canine_r: "brain face neck",
    t_upper_first_molar_tooth_l: "brain face neck",
    t_upper_first_molar_tooth_r: "brain face neck",
    t_upper_first_premolar_l: "brain face neck",
    t_upper_first_premolar_r: "brain face neck",
    t_upper_lateral_incisor_l: "brain face neck",
    t_upper_lateral_incisor_r: "brain face neck",
    t_upper_medial_incisor_l: "brain face neck",
    t_upper_medial_incisor_r: "brain face neck",
    t_upper_second_molar_tooth_l: "brain face neck",
    t_upper_second_molar_tooth_r: "brain face neck",
    t_upper_second_premolar_l: "brain face neck",
    t_upper_second_premolar_r: "brain face neck"
  }
};
