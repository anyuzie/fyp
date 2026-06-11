TRUNCATE TABLE
  survey_recipients,
  survey_responses,
  dashboards,
  surveys,
  survey_templates,
  users,
  schools,
  shared_routes
RESTART IDENTITY CASCADE;

INSERT INTO schools (school_name, address, mrt_desc, dgp_code, mainlevel_code, nature_code, type_code, zone_code, status, logo_url) VALUES
('ADMIRALTY PRIMARY SCHOOL', '11 WOODLANDS CIRCLE', 'Admiralty Station', 'WOODLANDS', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Admiralty Primary School.png'),
('ADMIRALTY SECONDARY SCHOOL', '31 WOODLANDS CRESCENT', 'ADMIRALTY MRT', 'WOODLANDS', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Admiralty Secondary School.png'),
('AHMAD IBRAHIM PRIMARY SCHOOL', '10 YISHUN STREET 11', 'Yishun', 'YISHUN', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Ahmad Ibrahim Primary School.png'),
('AHMAD IBRAHIM SECONDARY SCHOOL', '751 YISHUN AVENUE 7', 'CANBERRA MRT, YISHUN MRT', 'YISHUN', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Ahmad Ibrahim Secondary School.png'),
('AI TONG SCHOOL', '100 Bright Hill Drive', 'Bishan MRT', 'BISHAN', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'SOUTH', NULL, '/assets/schools/Ai Tong School.png'),
('ALEXANDRA PRIMARY SCHOOL', '2A Prince Charles Crescent', 'Redhill Station; Tiong Bahru Station', 'BUKIT MERAH', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Alexandra Primary School.png'),
('ANCHOR GREEN PRIMARY SCHOOL', '31 Anchorvale Drive', 'MRT : NE16-Sengkang; LRT : SW7-TongKang', 'SENG KANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Anchor Green Primary School.png'),
('ANDERSON PRIMARY SCHOOL', '19 ANG MO KIO AVE 9', 'Yio Chu Kang MRT Station (NS 15); Lentor MRT Station (TE5)', 'ANG MO KIO', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Anderson Primary School.png'),
('ANDERSON SECONDARY SCHOOL', '10 ANG MO KIO STREET 53', 'ANG MO KIO MRT, YIO CHU KANG MRT', 'ANG MO KIO', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Anderson Secondary School.png'),
('ANDERSON SERANGOON JUNIOR COLLEGE', '1033 Upper Serangoon Road', 'Kovan MRT Station', 'HOUGANG', 'JUNIOR COLLEGE', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Anderson Serangoon Junior College.png'),
('ANG MO KIO PRIMARY SCHOOL', '20 ANG MO KIO AVENUE 3', 'Ang Mo Kio MRT Station; Mayflower MRT Station', 'ANG MO KIO', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Ang Mo Kio Primary School.png'),
('ANG MO KIO SECONDARY SCHOOL', '6 ANG MO KIO STREET 22', 'ANG MO KIO MRT', 'ANG MO KIO', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Ang Mo Kio Secondary School.png'),
('ANGLICAN HIGH SCHOOL', '600 UPPER CHANGI ROAD', 'TANAH MERAH MRT', 'BEDOK', 'SECONDARY (S1-S4)', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'EAST', NULL, '/assets/schools/Anglican High School.png'),
('ANGLO-CHINESE SCHOOL (BARKER ROAD)', '60 BARKER ROAD', 'NEWTON MRT, STEVENS MRT', 'NOVENA', 'SECONDARY (S1-S5)', 'BOYS'' SCHOOL', 'GOVERNMENT-AIDED SCH', 'SOUTH', NULL, '/assets/schools/Anglo-Chinese School (Barker Road).png'),
('ANGLO-CHINESE SCHOOL (JUNIOR)', '16 WINSTEDT ROAD', 'Newton MRT Station', 'CENTRAL', 'PRIMARY', 'BOYS'' SCHOOL', 'GOVERNMENT-AIDED SCH', 'SOUTH', NULL, '/assets/schools/Anglo-Chinese School (Junior).png'),
('ANGLO-CHINESE JUNIOR COLLEGE', '25 DOVER CLOSE EAST', 'Buona Vista', 'QUEENSTOWN', 'JUNIOR COLLEGE', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'WEST', NULL, '/assets/schools/Anglo-Chinese Junior College.png'),
('ANGLO-CHINESE SCHOOL (INDEPENDENT)', '121 DOVER ROAD', 'DOVER MRT, BUONA VISTA MRT, ONE-NORTH MRT', 'QUEENSTOWN', 'MIXED LEVEL (S1-JC2)', 'CO-ED SCHOOL', 'INDEPENDENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Anglo-Chinese School (Independent).png'),
('ANGLO-CHINESE SCHOOL (PRIMARY)', '50 BARKER ROAD', 'Newton MRT Station', 'NOVENA', 'PRIMARY', 'BOYS'' SCHOOL', 'GOVERNMENT-AIDED SCH', 'SOUTH', NULL, '/assets/schools/Anglo-Chinese School (Primary).png'),
('ANGSANA PRIMARY SCHOOL', '51 Tampines Street 61', 'Tampines', 'TAMPINES', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Angsana Primary School.png'),
('ASSUMPTION ENGLISH SCHOOL', '622 UPPER BUKIT TIMAH ROAD', 'CASHEW MRT', 'BUKIT PANJANG', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'WEST', NULL, '/assets/schools/Assumption English School.png'),
('ASSUMPTION PATHWAY SCHOOL', '30 Cashew Road', 'DOWNTOWN LINE 2, CASHEW MRT', 'BUKIT PANJANG', 'SECONDARY (S1-S4)', 'CO-ED SCHOOL', 'SPECIALISED SCHOOL', 'WEST', NULL, '/assets/schools/Assumption Pathway School.png'),
('BARTLEY SECONDARY SCHOOL', '10 JALAN BUNGA RAMPAI', 'BARTLEY MRT, TAI SENG MRT', 'TOA PAYOH', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Bartley Secondary School.png'),
('BEACON PRIMARY SCHOOL', '36 Bukit Panjang Ring Road', 'Bangkit LRT, Fajar LRT Station, Bukit Panjang MRT', 'BUKIT PANJANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Beacon Primary School.png'),
('BEATTY SECONDARY SCHOOL', '1 TOA PAYOH NORTH', 'BRADDELL MRT, TOA PAYOH MRT', 'TOA PAYOH', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Beatty Secondary School.png'),
('BEDOK GREEN PRIMARY SCHOOL', '1 BEDOK SOUTH AVE 2', 'Bedok MRT Station, Tanah Merah MRT Station', 'BEDOK', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Bedok Green Primary School.png'),
('BEDOK GREEN SECONDARY SCHOOL', '360 BEDOK NORTH AVE 3', 'BEDOK MRT, BEDOK RESERVOIR MRT', 'BEDOK', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Bedok Green Secondary School.png'),
('BEDOK SOUTH SECONDARY SCHOOL', '1 JALAN LANGGAR BEDOK', 'TANAH MERAH MRT', 'BEDOK', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Bedok South Secondary School.png'),
('BEDOK VIEW SECONDARY SCHOOL', '6 BEDOK SOUTH AVENUE 3', 'TANAH MERAH MRT', 'BEDOK', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Bedok View Secondary School.png'),
('BENDEMEER PRIMARY SCHOOL', '91 BENDEMEER ROAD', 'Boon Keng, Kallang', 'KALLANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Bendemeer Primary School.png'),
('BENDEMEER SECONDARY SCHOOL', '1 ST WILFRED ROAD', 'BOON KENG MRT', 'KALLANG', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Bendemeer Secondary School.png'),
('BLANGAH RISE PRIMARY SCHOOL', '91 TELOK BLANGAH HEIGHTS', 'Telok Blangah, Tiong Bahru & Redhill', 'BUKIT MERAH', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Blangah Rise Primary School.png'),
('BOON LAY GARDEN PRIMARY SCHOOL', '20 BOON LAY DRIVE', 'Lakeside & Boon Lay', 'JURONG WEST', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Boon Lay Garden Primary School.png'),
('BOON LAY SECONDARY SCHOOL', '11 JURONG WEST STREET 65', 'Boon Lay', 'JURONG WEST', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Boon Lay Secondary School.png'),
('BOWEN SECONDARY SCHOOL', '2 LORONG NAPIRI', 'HOUGANG MRT, SERANGOON MRT, SENGKANG MRT', 'HOUGANG', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Bowen Secondary School.png'),
('BROADRICK SECONDARY SCHOOL', '61 DAKOTA CRESCENT', 'DAKOTA MRT', 'GEYLANG', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Broadrick Secondary School.png'),
('BUKIT BATOK SECONDARY SCHOOL', '50 BUKIT BATOK WEST AVE 8', 'BUKIT BATOK MRT', 'BUKIT BATOK', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Bukit Batok Secondary School.png'),
('BUKIT MERAH SECONDARY SCHOOL', '10 LENGKOK BAHRU', 'REDHILL MRT', 'BUKIT MERAH', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Bukit Merah Secondary School.png'),
('BUKIT PANJANG GOVT. HIGH SCHOOL', '7 CHOA CHU KANG AVE 4', 'CHOA CHU KANG MRT', 'CHOA CHU KANG', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Bukit Panjang Govt. High School.png'),
('BUKIT PANJANG PRIMARY SCHOOL', '109 CASHEW ROAD', 'From Pending LRT station to Choa Chu Kang MRT station', 'BUKIT PANJANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Bukit Panjang Primary School.png'),
('BUKIT TIMAH PRIMARY SCHOOL', '111 Lorong Kismis', 'Beauty World, Bukit Batok and Clementi Stations', 'BUKIT TIMAH', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Bukit Timah Primary School.png'),
('BUKIT VIEW PRIMARY SCHOOL', '18 BUKIT BATOK STREET 21', 'Bukit Batok MRT Station', 'BUKIT BATOK', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Bukit View Primary School.png'),
('BUKIT VIEW SECONDARY SCHOOL', '16 BUKIT BATOK STREET 21', 'BUKIT BATOK MRT', 'BUKIT BATOK', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Bukit View Secondary School.png'),
('CANBERRA PRIMARY SCHOOL', '21 ADMIRALTY DRIVE', 'Sembawang MRT Station', 'SEMBAWANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Canberra Primary School.png'),
('CANBERRA SECONDARY SCHOOL', '51 SEMBAWANG DRIVE', 'SEMBAWANG MRT', 'SEMBAWANG', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Canberra Secondary School.png'),
('CANOSSA CATHOLIC PRIMARY SCHOOL', '1 Sallim Road', 'Nearest MRT station: Mattar Station (about 3-minute walk)', 'GEYLANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'EAST', NULL, '/assets/schools/Canossa Catholic Primary School.png'),
('CANTONMENT PRIMARY SCHOOL', '1 CANTONMENT CLOSE', 'Tanjong Pagar; Outram Park', 'BUKIT MERAH', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Cantonment Primary School.png'),
('CASUARINA PRIMARY SCHOOL', '30 PASIR RIS ST 41', 'Pasir Ris MRT Station', 'PASIR RIS', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Casuarina Primary School.png'),
('CATHOLIC HIGH SCHOOL', '9 BISHAN STREET 22', 'BISHAN MRT', 'BISHAN', 'MIXED LEVEL (P1-S4)', 'BOYS'' SCHOOL', 'GOVERNMENT-AIDED SCH', 'NORTH', NULL, '/assets/schools/Catholic High School.png'),
('CATHOLIC JUNIOR COLLEGE', '129 WHITLEY ROAD', 'Toa Payoh (NS Line), Novena (NS Line), Stevens (DT Line), Caldecott (CC Line,TE Line)', 'NOVENA', 'JUNIOR COLLEGE', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'SOUTH', NULL, '/assets/schools/Catholic Junior College.png'),
('CEDAR GIRLS'' SECONDARY SCHOOL', '1 CEDAR AVENUE', 'WOODLEIGH MRT, POTONG PASIR MRT, MATTAR MRT', 'TOA PAYOH', 'SECONDARY (S1-S4)', 'GIRLS'' SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Cedar Girls.png'),
('CEDAR PRIMARY SCHOOL', '15 CEDAR AVENUE', 'Potong Pasir MRT Station', 'TOA PAYOH', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Cedar Primary School.png'),
('CHANGKAT CHANGI SECONDARY SCHOOL', '23 SIMEI ST 3', 'SIMEI MRT', 'TAMPINES', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Changkat Changi Secondary School.png'),
('CHANGKAT PRIMARY SCHOOL', '11 SIMEI ST 3', 'Simei MRT Station', 'TAMPINES', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Changkat Primary School.png'),
('CHIJ (KATONG) PRIMARY', '17 MARTIA ROAD', 'MARINE PARADE; EUNOS; PAYA LEBAR', 'BEDOK', 'PRIMARY', 'GIRLS'' SCHOOL', 'GOVERNMENT-AIDED SCH', 'EAST', NULL, '/assets/schools/Chij (Katong) Primary.png'),
('CHIJ (KELLOCK)', '1 Bukit Teresa Road', 'Outram Park Station', 'BUKIT MERAH', 'PRIMARY', 'GIRLS'' SCHOOL', 'GOVERNMENT-AIDED SCH', 'SOUTH', NULL, '/assets/schools/Chij (Kellock).png'),
('CHIJ KATONG CONVENT', '346 MARINE TERRACE', 'BEDOK MRT, KEMBANGAN MRT, EUNOS MRT, PAYA LEBAR MRT, MARINE TERRACE MRT', 'MARINE PARADE', 'SECONDARY (S1-S5)', 'GIRLS'' SCHOOL', 'GOVERNMENT-AIDED SCH', 'EAST', NULL, '/assets/schools/Chij Katong Convent.png'),
('CHIJ OUR LADY OF GOOD COUNSEL', '2C Burghley Drive', 'Ang Mo Kio MRT, Bishan MRT, Serangoon MRT station.', 'SERANGOON', 'PRIMARY', 'GIRLS'' SCHOOL', 'GOVERNMENT-AIDED SCH', 'SOUTH', NULL, '/assets/schools/Chij Our Lady Of Good Counsel.png'),
('CHIJ OUR LADY OF THE NATIVITY', '1257 UPPER SERANGOON ROAD', 'Hougang MRT', 'HOUGANG', 'PRIMARY', 'GIRLS'' SCHOOL', 'GOVERNMENT-AIDED SCH', 'SOUTH', NULL, '/assets/schools/Chij Our Lady Of The Nativity.png'),
('CHIJ OUR LADY QUEEN OF PEACE', '4 Chestnut Drive', 'Cashew and Hillview', 'BUKIT PANJANG', 'PRIMARY', 'GIRLS'' SCHOOL', 'GOVERNMENT-AIDED SCH', 'WEST', NULL, '/assets/schools/Chij Our Lady Queen Of Peace.png'),
('CHIJ PRIMARY (TOA PAYOH)', '628 Lorong 1 Toa Payoh', 'Toa Payoh', 'TOA PAYOH', 'PRIMARY', 'GIRLS'' SCHOOL', 'GOVERNMENT-AIDED SCH', 'SOUTH', NULL, '/assets/schools/Chij Primary (Toa Payoh).png'),
('CHIJ SECONDARY (TOA PAYOH)', '626 LORONG 1 TOA PAYOH', 'TOA PAYOH MRT', 'TOA PAYOH', 'SECONDARY (S1-S5)', 'GIRLS'' SCHOOL', 'GOVERNMENT-AIDED SCH', 'SOUTH', NULL, '/assets/schools/Chij Secondary (Toa Payoh).png'),
('CHIJ ST. JOSEPH''S CONVENT', '62 SENGKANG EAST WAY', 'SENGKANG MRT', 'SENG KANG', 'SECONDARY (S1-S5)', 'GIRLS'' SCHOOL', 'GOVERNMENT-AIDED SCH', 'NORTH', NULL, '/assets/schools/Chij St. Joseph.png'),
('CHIJ ST. NICHOLAS GIRLS'' SCHOOL', '501 ANG MO KIO STREET 13', 'ANG MO KIO MRT, YIO CHU KANG MRT, MAYFLOWER MRT', 'ANG MO KIO', 'MIXED LEVEL (P1-S4)', 'GIRLS'' SCHOOL', 'GOVERNMENT-AIDED SCH', 'NORTH', NULL, '/assets/schools/Chij St. Nicholas Girls.png'),
('CHIJ ST. THERESA''S CONVENT', '160 LOWER DELTA ROAD', 'HARBOURFRONT MRT, TIONG BAHRU MRT', 'BUKIT MERAH', 'SECONDARY (S1-S5)', 'GIRLS'' SCHOOL', 'GOVERNMENT-AIDED SCH', 'SOUTH', NULL, '/assets/schools/Chij St. Theresa.png'),
('CHONGFU SCHOOL', '170 YISHUN AVENUE 6', 'Yishun MRT station', 'YISHUN', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'NORTH', NULL, '/assets/schools/Chongfu School.png'),
('CHONGZHENG PRIMARY SCHOOL', '1 TAMPINES STREET 21', 'Tampines MRT Station; Tampines East MRT Station', 'TAMPINES', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Chongzheng Primary School.png'),
('CHRIST CHURCH SECONDARY SCHOOL', '20 WOODLANDS DRIVE 17', 'WOODLANDS MRT, WOODLANDS SOUTH MRT', 'WOODLANDS', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'NORTH', NULL, '/assets/schools/Christ Church Secondary School.png'),
('CHUA CHU KANG PRIMARY SCHOOL', '20 CHOA CHU KANG AVENUE 2', 'Choa Chu Kang MRT Station and Southview LRT Station', 'CHOA CHU KANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Chua Chu Kang Primary School.png'),
('CHUA CHU KANG SECONDARY SCHOOL', '31 TECK WHYE CRESCENT', 'CHOA CHU KANG MRT, PHOENIX LRT', 'CHOA CHU KANG', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Chua Chu Kang Secondary School.png'),
('CHUNG CHENG HIGH SCHOOL (MAIN)', '50 GOODMAN ROAD', 'DAKOTA MRT', 'MARINE PARADE', 'SECONDARY (S1-S4)', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'EAST', NULL, '/assets/schools/Chung Cheng High School (Main).png'),
('CHUNG CHENG HIGH SCHOOL (YISHUN)', '11 YISHUN STREET 61', 'KHATIB MRT', 'YISHUN', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'NORTH', NULL, '/assets/schools/Chung Cheng High School (Yishun).png'),
('CLEMENTI PRIMARY SCHOOL', '8 CLEMENTI AVE 3', 'Clementi MRT Station', 'CLEMENTI', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Clementi Primary School.png'),
('CLEMENTI TOWN SECONDARY SCHOOL', '10 CLEMENTI AVE 3', 'CLEMENTI MRT', 'CLEMENTI', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Clementi Town Secondary School.png'),
('COMMONWEALTH SECONDARY SCHOOL', '698 WEST COAST ROAD', 'JURONG EAST MRT, CLEMENTI MRT', 'JURONG EAST', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Commonwealth Secondary School.png'),
('COMPASSVALE PRIMARY SCHOOL', '21 COMPASSVALE ST', 'Sengkang', 'SENG KANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Compassvale Primary School.png'),
('COMPASSVALE SECONDARY SCHOOL', '51 COMPASSVALE CRESCENT', 'SENGKANG MRT, COMPASSVALE LRT', 'SENG KANG', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Compassvale Secondary School.png'),
('CONCORD PRIMARY SCHOOL', '3 CHOA CHU KANG AVE 4', 'Choa Chu Kang MRT Station', 'CHOA CHU KANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Concord Primary School.png'),
('CORPORATION PRIMARY SCHOOL', '31 JURONG WEST STREET 24', 'BOON LAY STATION; LAKESIDE STATION', 'JURONG WEST', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Corporation Primary School.png'),
('CRESCENT GIRLS'' SCHOOL', '357 TANGLIN ROAD', 'REDHILL MRT', 'BUKIT MERAH', 'SECONDARY (S1-S4)', 'GIRLS'' SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Crescent Girls.png'),
('CREST SECONDARY SCHOOL', '561 JURONG EAST STREET 24', 'BUKIT BATOK MRT, JURONG EAST MRT', 'JURONG EAST', 'SECONDARY (S1-S4)', 'CO-ED SCHOOL', 'SPECIALISED SCHOOL', 'WEST', NULL, '/assets/schools/Crest Secondary School.png'),
('DAMAI PRIMARY SCHOOL', '52 BEDOK RESERVOIR CRESCENT', 'Bedok North MRT Station', 'BEDOK', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Damai Primary School.png'),
('DAMAI SECONDARY SCHOOL', '4800 BEDOK RESERVOIR ROAD', 'BEDOK RESERVOIR MRT, BEDOK MRT, TAMPINES MRT', 'BEDOK', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Damai Secondary School.png'),
('DAZHONG PRIMARY SCHOOL', '35 BUKIT BATOK STREET 31', 'Bukit Gombak', 'BUKIT BATOK', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Dazhong Primary School.png'),
('DE LA SALLE SCHOOL', '11 Choa Chu Kang St 52', 'YEW TEE MRT', 'CHOA CHU KANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'WEST', NULL, '/assets/schools/De La Salle School.png'),
('DEYI SECONDARY SCHOOL', '1 ANG MO KIO STREET 42', 'ANG MO KIO MRT', 'ANG MO KIO', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Deyi Secondary School.png'),
('DUNEARN SECONDARY SCHOOL', '21 BUKIT BATOK WEST AVENUE 2', 'BUKIT BATOK MRT, BUKIT GOMBAK MRT', 'BUKIT BATOK', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Dunearn Secondary School.png'),
('DUNMAN HIGH SCHOOL', '10 TANJONG RHU ROAD', 'KATONG PARK MRT, ALJUNIED MRT, KALLANG MRT, MOUNTBATTEN MRT', 'KALLANG', 'MIXED LEVEL (S1-JC2)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Dunman High School.png'),
('DUNMAN SECONDARY SCHOOL', '21 TAMPINES STREET 45', 'TAMPINES EAST MRT', 'TAMPINES', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Dunman Secondary School.png'),
('EAST SPRING PRIMARY SCHOOL', '31 TAMPINES ST 33', 'Tampines', 'TAMPINES', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/East Spring Primary School.png'),
('EAST SPRING SECONDARY SCHOOL', '30 TAMPINES STREET 34', 'TAMPINES MRT, TAMPINES EAST MRT', 'TAMPINES', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/East Spring Secondary School.png'),
('EDGEFIELD PRIMARY SCHOOL', '41 EDGEFIELD PLAINS', 'Punggol MRT', 'PUNGGOL', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Edgefield Primary School.png'),
('EDGEFIELD SECONDARY SCHOOL', '36 PUNGGOL FIELD', 'PUNGGOL MRT', 'PUNGGOL', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Edgefield Secondary School.png'),
('ELIAS PARK PRIMARY SCHOOL', '11 PASIR RIS STREET 52', 'Pasir Ris MRT', 'PASIR RIS', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Elias Park Primary School.png'),
('ENDEAVOUR PRIMARY SCHOOL', '10 Admiralty Link', 'Sembawang MRT Station', 'SEMBAWANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Endeavour Primary School.png'),
('EUNOIA JUNIOR COLLEGE', '2 Sin Ming Place', 'Bishan MRT Station, Marymount MRT Station, Ang Mo Kio MRT Station, Bright Hill MRT Station', 'BISHAN', 'JUNIOR COLLEGE', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Eunoia Junior College.png'),
('EVERGREEN PRIMARY SCHOOL', '31 WOODLANDS CIRCLE', 'Admiralty', 'WOODLANDS', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Evergreen Primary School.png'),
('EVERGREEN SECONDARY SCHOOL', '11 WOODLANDS STREET 83', 'WOODLANDS MRT', 'WOODLANDS', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Evergreen Secondary School.png'),
('FAIRFIELD METHODIST SCHOOL (PRIMARY)', '100 DOVER ROAD', 'One-North MRT, Buona Vista MRT & Dover MRT', 'QUEENSTOWN', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'SOUTH', NULL, '/assets/schools/Fairfield Methodist School (Primary).png'),
('FAIRFIELD METHODIST SCHOOL (SECONDARY)', '102 DOVER ROAD', 'BUONA VISTA MRT, ONE-NORTH MRT', 'QUEENSTOWN', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'SOUTH', NULL, '/assets/schools/Fairfield Methodist School (Secondary).png'),
('FARRER PARK PRIMARY SCHOOL', '2 FARRER PARK ROAD', 'Farrer Park MRT Station', 'KALLANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Farrer Park Primary School.png'),
('FENGSHAN PRIMARY SCHOOL', '307 BEDOK NORTH ROAD', 'Bedok MRT', 'BEDOK', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Fengshan Primary School.png'),
('FERN GREEN PRIMARY SCHOOL', '70 Fernvale Link', 'Kupang LRT Station (SW3)', 'SENG KANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Fern Green Primary School.png'),
('FERNVALE PRIMARY SCHOOL', '1 Fernvale Lane', 'Fernvale LRT (Sengkang West Loop)', 'SENG KANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Fernvale Primary School.png'),
('FIRST TOA PAYOH PRIMARY SCHOOL', '7 LORONG 8 TOA PAYOH', 'Braddell & Toa Payoh Stations', 'TOA PAYOH', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/First Toa Payoh Primary School.png'),
('FRONTIER PRIMARY SCHOOL', '20 Jurong West Street 61', 'Pioneer MRT Station (EW28)', 'JURONG WEST', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Frontier Primary School.png'),
('FUCHUN PRIMARY SCHOOL', '23 WOODLANDS AVENUE 1', 'Marsiling', 'WOODLANDS', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Fuchun Primary School.png'),
('FUCHUN SECONDARY SCHOOL', 'na', 'na', 'WOODLANDS', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, NULL),
('FUHUA PRIMARY SCHOOL', '65 JURONG EAST STREET 13', 'JURONG EAST MRT STATION', 'JURONG EAST', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Fuhua Primary School.png'),
('FUHUA SECONDARY SCHOOL', '5 JURONG WEST STREET 41', 'CHINESE GARDEN MRT, LAKESIDE MRT', 'JURONG WEST', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Fuhua Secondary School.png'),
('GAN ENG SENG PRIMARY SCHOOL', '100 REDHILL CLOSE', 'Redhill', 'BUKIT MERAH', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Gan Eng Seng Primary School.png'),
('GAN ENG SENG SCHOOL', '1 HENDERSON ROAD', 'REDHILL MRT, TIONG BAHRU MRT', 'BUKIT MERAH', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Gan Eng Seng School.png'),
('GEYLANG METHODIST SCHOOL (PRIMARY)', '4 Geylang East Central', 'Aljunied', 'GEYLANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'EAST', NULL, '/assets/schools/Geylang Methodist School (Primary).png'),
('GEYLANG METHODIST SCHOOL (SECONDARY)', '2 GEYLANG EAST CENTRAL', 'ALJUNIED MRT', 'GEYLANG', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'EAST', NULL, '/assets/schools/Geylang Methodist School (Secondary).png'),
('GONGSHANG PRIMARY SCHOOL', '1 TAMPINES STREET 42', 'Tampines (Downtown Line and East West Line) and Tampines East (Downtown Line)', 'TAMPINES', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Gongshang Primary School.png'),
('GREENDALE PRIMARY SCHOOL', '50 Edgedale Plains', 'Punggol LRT: Coral Edge', 'PUNGGOL', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Greendale Primary School.png'),
('GREENDALE SECONDARY SCHOOL', '51 EDGEDALE PLAINS', 'PUNGGOL MRT, MERIDIAN LRT', 'PUNGGOL', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Greendale Secondary School.png'),
('GREENRIDGE PRIMARY SCHOOL', '11 JELAPANG ROAD', 'Senja LRT station, Jelapang LRT Station', 'BUKIT PANJANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Greenridge Primary School.png'),
('GREENRIDGE SECONDARY SCHOOL', '31 Gangsa Road', 'Bukit Panjang MRT, Bukit Panjang LRT, Petir LRT', 'BUKIT PANJANG', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Greenridge Secondary School.png'),
('GREENWOOD PRIMARY SCHOOL', '11 WOODLANDS DR 62', 'Admiralty MRT Station', 'WOODLANDS', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Greenwood Primary School.png'),
('GUANGYANG SECONDARY SCHOOL', '8 BISHAN STREET 12', 'BISHAN MRT', 'BISHAN', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Guangyang Secondary School.png'),
('HAI SING CATHOLIC SCHOOL', '15 PASIR RIS STREET 21', 'PASIR RIS MRT', 'PASIR RIS', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'EAST', NULL, '/assets/schools/Hai Sing Catholic School.png'),
('HAIG GIRLS'' SCHOOL', '51 Koon Seng Road', 'Eunos, Dakota', 'GEYLANG', 'PRIMARY', 'GIRLS'' SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Haig Girls.png'),
('HENRY PARK PRIMARY SCHOOL', '1 HOLLAND GROVE ROAD', 'Buona Vista MRT, Clementi MRT', 'BUKIT TIMAH', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Henry Park Primary School.png'),
('HILLGROVE SECONDARY SCHOOL', '10 BUKIT BATOK STREET 52', 'BUKIT BATOK MRT, BUKIT GOMBAK MRT', 'BUKIT BATOK', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Hillgrove Secondary School.png'),
('HOLY INNOCENTS'' HIGH SCHOOL', '1191 UPPER SERANGOON ROAD', 'HOUGANG MRT', 'HOUGANG', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'SOUTH', NULL, '/assets/schools/Holy Innocents.png'),
('HOLY INNOCENTS'' PRIMARY SCHOOL', '5 Lorong Low Koon', '2km walk to Hougang MRT', 'HOUGANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'SOUTH', NULL, '/assets/schools/Holy Innocents.png'),
('HONG WEN SCHOOL', '30 TOWNER ROAD', 'Boon Keng MRT', 'KALLANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'SOUTH', NULL, '/assets/schools/Hong Wen School.png'),
('HORIZON PRIMARY SCHOOL', '61 Edgedale Plains', 'Punggol MRT Station (NE17)', 'PUNGGOL', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Horizon Primary School.png'),
('HOUGANG PRIMARY SCHOOL', '1 HOUGANG ST 93', 'Ang Mo Kio, Buangkok, Hougang, Sengkang, Yio Chu Kang', 'HOUGANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Hougang Primary School.png'),
('HOUGANG SECONDARY SCHOOL', '2 HOUGANG STREET 93', 'HOUGANG MRT, BUANGKOK MRT', 'HOUGANG', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Hougang Secondary School.png'),
('HUA YI SECONDARY SCHOOL', '60 JURONG WEST ST 42', 'LAKESIDE MRT, CHINESE GARDEN MRT', 'JURONG WEST', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Hua Yi Secondary School.png'),
('HUAMIN PRIMARY SCHOOL', '21 YISHUN AVENUE 11', 'Yishun MRT Station', 'YISHUN', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Huamin Primary School.png'),
('HWA CHONG INSTITUTION', '661 BUKIT TIMAH ROAD', 'TAN KAH KEE MRT', 'BUKIT TIMAH', 'MIXED LEVEL (S1-JC2)', 'CO-ED SCHOOL', 'INDEPENDENT SCHOOL', 'WEST', NULL, '/assets/schools/Hwa Chong Institution.png'),
('INNOVA PRIMARY SCHOOL', '80 Woodlands Drive 17', 'Woodlands', 'WOODLANDS', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Innova Primary School.png'),
('JIEMIN PRIMARY SCHOOL', '2 YISHUN STREET 71', 'Yishun MRT Station', 'YISHUN', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Jiemin Primary School.png'),
('JING SHAN PRIMARY SCHOOL', '5 ANG MO KIO ST 52', 'Ang Mo Kio MRT', 'ANG MO KIO', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Jing Shan Primary School.png'),
('JUNYUAN PRIMARY SCHOOL', '2 Tampines Street 91', 'Tampines West (Downtown Line); Tampines (East-West Line)', 'TAMPINES', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Junyuan Primary School.png'),
('JUNYUAN SECONDARY SCHOOL', '11 TAMPINES STREET 84', 'TAMPINES MRT, TAMPINES WEST MRT', 'TAMPINES', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Junyuan Secondary School.png'),
('JURONG PIONEER JUNIOR COLLEGE', '21 Teck Whye Walk', 'Choa Chu Kang / Bt Panjang / Phoenix Station (LRT)', 'CHOA CHU KANG', 'JUNIOR COLLEGE', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Jurong Pioneer Junior College.png'),
('JURONG PRIMARY SCHOOL', '320 JURONG EAST Street 32', 'Lakeside MRT Station, Jurong East MRT Station', 'JURONG EAST', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Jurong Primary School.png'),
('JURONG SECONDARY SCHOOL', '31 YUAN CHING ROAD', 'LAKESIDE MRT', 'JURONG WEST', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Jurong Secondary School.png'),
('JURONG WEST PRIMARY SCHOOL', '30 JURONG WEST ST 61', 'Pioneer MRT Station', 'JURONG WEST', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Jurong West Primary School.png'),
('JURONG WEST SECONDARY SCHOOL', '61 JURONG WEST STREET 65', 'BOON LAY MRT, PIONEER MRT', 'JURONG WEST', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Jurong West Secondary School.png'),
('JURONGVILLE SECONDARY SCHOOL', '202 JURONG EAST AVENUE 1', 'JURONG EAST MRT, LAKESIDE MRT', 'JURONG EAST', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Jurongville Secondary School.png'),
('JUYING SECONDARY SCHOOL', '33 JURONG WEST STREET 91', 'BOON LAY MRT, PIONEER MRT, JOO KOON MRT', 'JURONG WEST', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Juying Secondary School.png'),
('KEMING PRIMARY SCHOOL', '90 BUKIT BATOK EAST AVENUE 6', 'Bukit Batok', 'BUKIT BATOK', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Keming Primary School.png'),
('KENT RIDGE SECONDARY SCHOOL', '147 WEST COAST ROAD', 'CLEMENTI MRT, HAW PAR VILLA MRT', 'CLEMENTI', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Kent Ridge Secondary School.png'),
('KHENG CHENG SCHOOL', '15 LORONG 3 TOA PAYOH', 'Braddell', 'TOA PAYOH', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'SOUTH', NULL, '/assets/schools/Kheng Cheng School.png'),
('KONG HWA SCHOOL', '350 GUILLEMARD ROAD', 'Dakota', 'GEYLANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'EAST', NULL, '/assets/schools/Kong Hwa School.png'),
('KRANJI PRIMARY SCHOOL', '11 CHOA CHU KANG STREET 54', 'Yew Tee MRT', 'CHOA CHU KANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Kranji Primary School.png'),
('KRANJI SECONDARY SCHOOL', '61 CHOA CHU KANG STREET 51', 'CHOA CHU KANG MRT, YEW TEE MRT', 'CHOA CHU KANG', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Kranji Secondary School.png'),
('KUO CHUAN PRESBYTERIAN PRIMARY SCHOOL', '8 BISHAN STREET 13', 'Bishan MRT Station', 'BISHAN', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'SOUTH', NULL, '/assets/schools/Kuo Chuan Presbyterian Primary School.png'),
('KUO CHUAN PRESBYTERIAN SECONDARY SCHOOL', '10 BISHAN STREET 13', 'BISHAN MRT', 'BISHAN', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'SOUTH', NULL, '/assets/schools/Kuo Chuan Presbyterian Secondary School.png'),
('LAKESIDE PRIMARY SCHOOL', '161 Corporation Walk', 'Lakeside MRT', 'JURONG WEST', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Lakeside Primary School.png'),
('LIANHUA PRIMARY SCHOOL', '2 BUKIT BATOK STREET 52', 'Bukit Gombak/Bukit Batok', 'BUKIT BATOK', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Lianhua Primary School.png'),
('LOYANG VIEW SECONDARY SCHOOL', '12 PASIR RIS STREET 11', 'PASIR RIS MRT', 'PASIR RIS', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Loyang View Secondary School.png'),
('MAHA BODHI SCHOOL', '10 UBI AVENUE 1', 'Eunos Station (Transfer Bus No.63, 63M); Ubi Station (Transfer Bus No. 137)', 'GEYLANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'EAST', NULL, '/assets/schools/Maha Bodhi School.png'),
('MANJUSRI SECONDARY SCHOOL', '20 UBI AVENUE 1', 'UBI MRT, MACPHERSON MRT', 'GEYLANG', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'EAST', NULL, '/assets/schools/Manjusri Secondary School.png'),
('MARIS STELLA HIGH SCHOOL', '25 MOUNT VERNON ROAD', 'BARTLEY MRT', 'TOA PAYOH', 'MIXED LEVEL (P1-S4)', 'BOYS'' SCHOOL', 'GOVERNMENT-AIDED SCH', 'NORTH', NULL, '/assets/schools/Maris Stella High School.png'),
('MEE TOH SCHOOL', '21 EDGEDALE PLAINS', 'Punggol Station', 'PUNGGOL', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'NORTH', NULL, '/assets/schools/Mee Toh School.png'),
('MARSILING PRIMARY SCHOOL', '31 WOODLANDS CENTRE ROAD', 'Marsiling MRT Station', 'WOODLANDS', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Marsiling Primary School.png'),
('MARSILING SECONDARY SCHOOL', '12 MARSILING ROAD', 'MARSILING MRT', 'WOODLANDS', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Marsiling Secondary School.png'),
('MARYMOUNT CONVENT SCHOOL', '20 Marymount Road', 'Braddell MRT Station or Caldecott MRT Station', 'TOA PAYOH', 'PRIMARY', 'GIRLS'' SCHOOL', 'GOVERNMENT-AIDED SCH', 'SOUTH', NULL, '/assets/schools/Marymount Convent School.png'),
('MAYFLOWER PRIMARY SCHOOL', '200 Ang Mo Kio Avenue 5', 'Yio Chu Kang MRT Station.', 'ANG MO KIO', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Mayflower Primary School.png'),
('MAYFLOWER SECONDARY SCHOOL', '2 ANG MO KIO STREET 21', 'ANG MO KIO MRT, MAYFLOWER MRT', 'ANG MO KIO', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Mayflower Secondary School.png'),
('MERIDIAN PRIMARY SCHOOL', '20 PASIR RIS ST 71', 'Pasir Ris MRT Station', 'PASIR RIS', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Meridian Primary School.png'),
('MERIDIAN SECONDARY SCHOOL', '31 PASIR RIS STREET 51', 'PASIR RIS MRT', 'PASIR RIS', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Meridian Secondary School.png'),
('METHODIST GIRLS'' SCHOOL (PRIMARY)', '11 Blackmore Drive', 'King Albert Park MRT', 'BUKIT TIMAH', 'PRIMARY', 'GIRLS'' SCHOOL', 'GOVERNMENT-AIDED SCH', 'WEST', NULL, '/assets/schools/Methodist Girls.png'),
('METHODIST GIRLS'' SCHOOL (SECONDARY)', '11 BLACKMORE DRIVE', 'KING ALBERT PARK MRT', 'BUKIT TIMAH', 'SECONDARY (S1-S4)', 'GIRLS'' SCHOOL', 'INDEPENDENT SCHOOL', 'WEST', NULL, '/assets/schools/Methodist Girls.png'),
('MILLENNIA INSTITUTE', '60 Bukit Batok West Avenue 8', 'Bukit Batok (NS 2)', 'BUKIT BATOK', 'CENTRALISED INSTITUTE', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Millennia Institute.png'),
('MONTFORT JUNIOR SCHOOL', '52 HOUGANG AVENUE 8', 'Hougang MRT & Bus Interchange', 'HOUGANG', 'PRIMARY', 'BOYS'' SCHOOL', 'GOVERNMENT-AIDED SCH', 'NORTH', NULL, '/assets/schools/Montfort Junior School.png'),
('MONTFORT SECONDARY SCHOOL', '50 HOUGANG AVENUE 8', 'HOUGANG MRT', 'HOUGANG', 'SECONDARY (S1-S5)', 'BOYS'' SCHOOL', 'GOVERNMENT-AIDED SCH', 'NORTH', NULL, '/assets/schools/Montfort Secondary School.png'),
('NAN CHIAU HIGH SCHOOL', '20 ANCHORVALE LINK', 'SENGKANG MRT, RENJONG LRT, TONGKANG LRT', 'SENG KANG', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'NORTH', NULL, '/assets/schools/Nan Chiau High School.png'),
('NAN CHIAU PRIMARY SCHOOL', '50 ANCHORVALE LINK', 'Sengkang Station', 'SENG KANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'NORTH', NULL, '/assets/schools/Nan Chiau Primary School.png'),
('NAN HUA HIGH SCHOOL', '41 CLEMENTI AVENUE 1', 'CLEMENTI MRT', 'CLEMENTI', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Nan Hua High School.png'),
('NAN HUA PRIMARY SCHOOL', '30 Jalan Lempeng', 'Clementi MRT Station', 'CLEMENTI', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'WEST', NULL, '/assets/schools/Nan Hua Primary School.png'),
('NANYANG GIRLS'' HIGH SCHOOL', '2 LINDEN DRIVE', 'SIXTH AVENUE MRT, TAN KAH KEE MRT', 'BUKIT TIMAH', 'SECONDARY (S1-S4)', 'GIRLS'' SCHOOL', 'INDEPENDENT SCHOOL', 'WEST', NULL, '/assets/schools/Nanyang Girls.png'),
('NANYANG JUNIOR COLLEGE', '128 SERANGOON AVENUE 3', 'Lorong Chuan (Circle Line/CC14)', 'SERANGOON', 'JUNIOR COLLEGE', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'SOUTH', NULL, '/assets/schools/Nanyang Junior College.png'),
('NANYANG PRIMARY SCHOOL', '52 KING''S ROAD', 'Farrer Rd MRT Station', 'BUKIT TIMAH', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'WEST', NULL, '/assets/schools/Nanyang Primary School.png'),
('NATIONAL JUNIOR COLLEGE', '37 HILLCREST ROAD', 'BOTANIC GARDENS MRT, TAN KAH KEE MRT, SIXTH AVENUE MRT', 'BUKIT TIMAH', 'MIXED LEVEL (S1-JC2)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/National Junior College.png'),
('NAVAL BASE PRIMARY SCHOOL', '7 YISHUN AVE 4', 'Yishun MRT Station', 'YISHUN', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Naval Base Primary School.png'),
('NAVAL BASE SECONDARY SCHOOL', '901 YISHUN RING ROAD', 'KHATIB MRT', 'YISHUN', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Naval Base Secondary School.png'),
('NEW TOWN PRIMARY SCHOOL', '300 Tanglin Halt Road', 'Commonwealth MRT Station', 'QUEENSTOWN', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/New Town Primary School.png'),
('NEW TOWN SECONDARY SCHOOL', '1020 DOVER ROAD', 'DOVER MRT, CLEMENTI MRT', 'QUEENSTOWN', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/New Town Secondary School.png'),
('NGEE ANN PRIMARY SCHOOL', '344 MARINE TERRACE', 'na', 'MARINE PARADE', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'EAST', NULL, '/assets/schools/Ngee Ann Primary School.png'),
('NGEE ANN SECONDARY SCHOOL', '1 TAMPINES STREET 32', 'TAMPINES MRT, SIMEI MRT, TAMPINES EAST MRT', 'TAMPINES', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'EAST', NULL, '/assets/schools/Ngee Ann Secondary School.png'),
('NORTH SPRING PRIMARY SCHOOL', '1 RIVERVALE STREET', 'NEL - Sengkang Station; LRT - Bakau Station', 'SENG KANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/North Spring Primary School.png'),
('NORTH VIEW PRIMARY SCHOOL', '210 YISHUN AVENUE 6', 'Yishun; Khatib', 'YISHUN', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/North View Primary School.png'),
('NORTH VISTA PRIMARY SCHOOL', '20 Compassvale Link', 'Buangkok MRT (NE15), Ranggung LRT (SE5)', 'SENG KANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/North Vista Primary School.png'),
('NORTH VISTA SECONDARY SCHOOL', '11 RIVERVALE LINK', 'SENGKANG MRT, BUANGKOK MRT, RANGGUNG LRT', 'SENG KANG', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/North Vista Secondary School.png'),
('NORTHBROOKS SECONDARY SCHOOL', '585 YISHUN RING ROAD', 'YISHUN MRT, KHATIB MRT', 'YISHUN', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Northbrooks Secondary School.png'),
('NORTHLAND PRIMARY SCHOOL', '15 YISHUN AVENUE 4', 'Yishun MRT Station', 'YISHUN', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Northland Primary School.png'),
('NORTHLAND SECONDARY SCHOOL', '3 YISHUN STREET 22', 'YISHUN MRT', 'YISHUN', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Northland Secondary School.png'),
('NORTHLIGHT SCHOOL', '151 Towner Road', 'BOON KENG (NE9)', 'KALLANG', 'SECONDARY (S1-S4)', 'CO-ED SCHOOL', 'SPECIALISED SCHOOL', 'SOUTH', NULL, '/assets/schools/Northlight School.png'),
('NORTHOAKS PRIMARY SCHOOL', '61 Sembawang Drive', 'Sembawang MRT', 'SEMBAWANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Northoaks Primary School.png'),
('NORTHSHORE PRIMARY SCHOOL', '30 Northshore Drive', 'Punggol Point LRT Station', 'PUNGGOL', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Northshore Primary School.png'),
('NUS HIGH SCHOOL OF MATHEMATICS AND SCIENCE', '20 Clementi Avenue 1', 'Nearest MRT Stations - Clementi and Dover', 'CLEMENTI', 'MIXED LEVEL (S1-JC2)', 'CO-ED SCHOOL', 'SPECIALISED INDEPENDENT SCHOOL', 'WEST', NULL, '/assets/schools/Nus High School Of Mathematics And Science.png'),
('OASIS PRIMARY SCHOOL', '71 Edgefield Plains', 'Damai LRT Station', 'PUNGGOL', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Oasis Primary School.png'),
('OPERA ESTATE PRIMARY SCHOOL', '48 FIDELIO STREET', 'Bedok, Kembangan', 'BEDOK', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Opera Estate Primary School.png'),
('ORCHID PARK SECONDARY SCHOOL', '10 YISHUN STREET 81', 'KHATIB MRT', 'YISHUN', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Orchid Park Secondary School.png'),
('OUTRAM SECONDARY SCHOOL', '3 YORK HILL', 'OUTRAM PARK MRT, CHINATOWN MRT', 'CENTRAL', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Outram Secondary School.png'),
('PALM VIEW PRIMARY SCHOOL', '150 Compassvale Bow', 'Buangkok', 'SENG KANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Palm View Primary School.png'),
('PARK VIEW PRIMARY SCHOOL', '60 PASIR RIS DRIVE 1', 'Pasir Ris MRT Station', 'PASIR RIS', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Park View Primary School.png'),
('PASIR RIS CREST SECONDARY SCHOOL', '11 PASIR RIS STREET 41', 'PASIR RIS MRT', 'PASIR RIS', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Pasir Ris Crest Secondary School.png'),
('PASIR RIS PRIMARY SCHOOL', '5 PASIR RIS STREET 21', 'Pasir Ris MRT', 'PASIR RIS', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Pasir Ris Primary School.png'),
('PASIR RIS SECONDARY SCHOOL', '390 TAMPINES STREET 21', 'TAMPINES MRT, TAMPINES EAST MRT, TAMPINES WEST MRT', 'TAMPINES', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Pasir Ris Secondary School.png'),
('PAYA LEBAR METHODIST GIRLS'' SCHOOL (PRIMARY)', '298 LORONG AH SOO', 'Kovan (NE13), Serangoon(NE12/CC13)', 'HOUGANG', 'PRIMARY', 'GIRLS'' SCHOOL', 'GOVERNMENT-AIDED SCH', 'EAST', NULL, '/assets/schools/Paya Lebar Methodist Girls.png'),
('PAYA LEBAR METHODIST GIRLS'' SCHOOL (SECONDARY)', '296 LOR AH SOO', 'KOVAN MRT, SERANGOON MRT', 'HOUGANG', 'SECONDARY (S1-S5)', 'GIRLS'' SCHOOL', 'GOVERNMENT-AIDED SCH', 'EAST', NULL, '/assets/schools/Paya Lebar Methodist Girls.png'),
('PEI CHUN PUBLIC SCHOOL', '16 LORONG 7 TOA PAYOH', 'Toa Payoh MRT Station and Braddell MRT Station', 'TOA PAYOH', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'SOUTH', NULL, '/assets/schools/Pei Chun Public School.png'),
('PEI HWA PRESBYTERIAN PRIMARY SCHOOL', '7 PEI WAH AVENUE', 'Beauty World', 'BUKIT TIMAH', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'WEST', NULL, '/assets/schools/Pei Hwa Presbyterian Primary School.png'),
('PEI HWA SECONDARY SCHOOL', '21 FERNVALE LINK', 'SENGKANG MRT, LAYAR LRT', 'SENG KANG', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Pei Hwa Secondary School.png'),
('PEI TONG PRIMARY SCHOOL', '15 CLEMENTI AVENUE 5', 'Clementi', 'CLEMENTI', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Pei Tong Primary School.png'),
('PEICAI SECONDARY SCHOOL', '10 SERANGOON AVENUE 4', 'SERANGOON MRT', 'SERANGOON', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Peicai Secondary School.png'),
('PEIRCE SECONDARY SCHOOL', '10 SIN MING WALK', 'ANG MO KIO MRT, BISHAN MRT, MARYMOUNT MRT, BRIGHT HILL MRT', 'BISHAN', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Peirce Secondary School.png'),
('PEIYING PRIMARY SCHOOL', '651 YISHUN RING ROAD', 'Khatib', 'YISHUN', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Peiying Primary School.png'),
('PIONEER PRIMARY SCHOOL', '80 TENGAH GARDEN AVENUE', 'Boon Lay Station', 'TENGAH', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Pioneer Primary School.png'),
('POI CHING SCHOOL', '21 TAMPINES STREET 71', 'Tampines MRT', 'TAMPINES', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'EAST', NULL, '/assets/schools/Poi Ching School.png'),
('PRESBYTERIAN HIGH SCHOOL', '5209 ANG MO KIO AVENUE 6', 'YIO CHU KANG MRT', 'ANG MO KIO', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'SOUTH', NULL, '/assets/schools/Presbyterian High School.png'),
('PRINCESS ELIZABETH PRIMARY SCHOOL', '30 BUKIT BATOK WEST AVENUE 3', 'Bukit Batok MRT Station', 'BUKIT BATOK', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Princess Elizabeth Primary School.png'),
('PUNGGOL COVE PRIMARY SCHOOL', '52 Sumang Walk', 'Nibong LRT Station', 'PUNGGOL', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Punggol Cove Primary School.png'),
('PUNGGOL GREEN PRIMARY SCHOOL', '98 Punggol Walk', 'Punggol MRT Station', 'PUNGGOL', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Punggol Green Primary School.png'),
('PUNGGOL PRIMARY SCHOOL', '61 HOUGANG AVENUE 8', 'Hougang, Buangkok', 'HOUGANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Punggol Primary School.png'),
('PUNGGOL SECONDARY SCHOOL', '51 EDGEFIELD PLAINS', 'PUNGGOL MRT, COVE LRT', 'PUNGGOL', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Punggol Secondary School.png'),
('PUNGGOL VIEW PRIMARY SCHOOL', '9 Punggol Place', 'Punggol MRT Station', 'PUNGGOL', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Punggol View Primary School.png'),
('QIFA PRIMARY SCHOOL', '50 WEST COAST AVENUE', 'Clementi MRT Station', 'CLEMENTI', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Qifa Primary School.png'),
('QIHUA PRIMARY SCHOOL', '5 WOODLANDS STREET 81', 'Woodlands MRT Station', 'WOODLANDS', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Qihua Primary School.png'),
('QUEENSTOWN PRIMARY SCHOOL', '310 MARGARET DR', 'Queenstown MRT', 'QUEENSTOWN', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Queenstown Primary School.png'),
('QUEENSTOWN SECONDARY SCHOOL', '1 STRATHMORE ROAD', 'REDHILL MRT, QUEENSTOWN MRT', 'QUEENSTOWN', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Queenstown Secondary School.png'),
('QUEENSWAY SECONDARY SCHOOL', '2A MARGARET DRIVE', 'COMMONWEALTH MRT, QUEENSTOWN MRT', 'QUEENSTOWN', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Queensway Secondary School.png'),
('RADIN MAS PRIMARY SCHOOL', '1 BUKIT PURMEI AVENUE', 'Tiong Bahru MRT; HarbourFront MRT', 'BUKIT MERAH', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Radin Mas Primary School.png'),
('RAFFLES GIRLS'' PRIMARY SCHOOL', '21 Hillcrest Road', 'TAN KAH KEE MRT STATION', 'BUKIT TIMAH', 'PRIMARY', 'GIRLS'' SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Raffles Girls.png'),
('RAFFLES GIRLS'' SCHOOL (SECONDARY)', '2 BRADDELL RISE', 'BRADDELL MRT, CALDECOTT MRT', 'TOA PAYOH', 'SECONDARY (S1-S4)', 'GIRLS'' SCHOOL', 'INDEPENDENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Raffles Girls.png'),
('RAFFLES INSTITUTION', '1 RAFFLES INSTITUTION LANE', 'BISHAN MRT, MARYMOUNT MRT', 'BISHAN', 'MIXED LEVEL (S1-JC2)', 'CO-ED SCHOOL', 'INDEPENDENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Raffles Institution.png'),
('RED SWASTIKA SCHOOL', '350 BEDOK NORTH AVENUE 3', 'Bedok Reservoir MRT', 'BEDOK', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'EAST', NULL, '/assets/schools/Red Swastika School.png'),
('REGENT SECONDARY SCHOOL', '50 CHOA CHU KANG NORTH 5', 'YEW TEE MRT, CHOA CHU KANG MRT', 'CHOA CHU KANG', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Regent Secondary School.png'),
('RIVER VALLEY HIGH SCHOOL', '6 BOON LAY AVENUE', 'BOON LAY MRT, LAKESIDE MRT', 'JURONG WEST', 'MIXED LEVEL (S1-JC2)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/River Valley High School.png'),
('RIVER VALLEY PRIMARY SCHOOL', '2 RIVER VALLEY GREEN', 'Somerset MRT', 'CENTRAL', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/River Valley Primary School.png'),
('RIVERSIDE PRIMARY SCHOOL', '110 Woodlands Crescent', 'Admiralty MRT Station', 'WOODLANDS', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Riverside Primary School.png'),
('RIVERSIDE SECONDARY SCHOOL', '3 WOODLANDS STREET 81', 'WOODLANDS MRT', 'WOODLANDS', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Riverside Secondary School.png'),
('RIVERVALE PRIMARY SCHOOL', '80 RIVERVALE DRIVE', 'Nearest LRT Station : Rumbia', 'SENG KANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Rivervale Primary School.png'),
('ROSYTH SCHOOL', '21 Serangoon North Avenue 4', 'Ang Mo Kio, Serangoon', 'SERANGOON', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Rosyth School.png'),
('RULANG PRIMARY SCHOOL', '6 JURONG WEST STREET 52', 'Lakeside', 'JURONG WEST', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Rulang Primary School.png'),
('SCHOOL OF SCIENCE AND TECHNOLOGY, SINGAPORE', '1 Technology Drive', 'Dover', 'CLEMENTI', 'SECONDARY (S1-S4)', 'CO-ED SCHOOL', 'SPECIALISED INDEPENDENT SCHOOL', 'WEST', NULL, '/assets/schools/School Of Science And Technology, Singapore.png'),
('SCHOOL OF THE ARTS, SINGAPORE', '1 Zubir Said Drive', 'Dhoby Ghaut', 'CENTRAL', 'MIXED LEVEL (S1-JC2)', 'CO-ED SCHOOL', 'SPECIALISED INDEPENDENT SCHOOL', 'SOUTH', NULL, '/assets/schools/School Of The Arts, Singapore.png'),
('SEMBAWANG PRIMARY SCHOOL', '10 SEMBAWANG DRIVE', 'Sembawang MRT (6 to 8-minute walk)', 'SEMBAWANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Sembawang Primary School.png'),
('SEMBAWANG SECONDARY SCHOOL', '30 SEMBAWANG CRESCENT', 'SEMBAWANG MRT', 'SEMBAWANG', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Sembawang Secondary School.png'),
('SENG KANG PRIMARY SCHOOL', '21 COMPASSVALE WALK', 'Sengkang MRT', 'SENG KANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Seng Kang Primary School.png'),
('SENG KANG SECONDARY SCHOOL', '10 COMPASSVALE LANE', 'SENGKANG MRT, RANGGUNG LRT', 'SENG KANG', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Seng Kang Secondary School.png'),
('SENGKANG GREEN PRIMARY SCHOOL', '15 Fernvale Road', 'Fernvale LRT (SW5) - (Sengkang West Loop)', 'SENG KANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Sengkang Green Primary School.png'),
('SERANGOON GARDEN SECONDARY SCHOOL', '21 SERANGOON NORTH AVENUE 1', 'SERANGOON MRT, ANG MO KIO MRT', 'SERANGOON', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Serangoon Garden Secondary School.png'),
('SERANGOON SECONDARY SCHOOL', '11 UPPER SERANGOON VIEW', 'HOUGANG MRT, KANGKAR LRT', 'HOUGANG', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Serangoon Secondary School.png'),
('SHUQUN PRIMARY SCHOOL', '8 JURONG WEST STREET 51', 'W11 Lakeside', 'JURONG WEST', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Shuqun Primary School.png'),
('SI LING PRIMARY SCHOOL', '61 WOODLANDS AVENUE 1', 'Woodlands', 'WOODLANDS', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Si Ling Primary School.png'),
('SINGAPORE CHINESE GIRLS'' PRIMARY SCHOOL', '190 DUNEARN ROAD', 'Stevens', 'NOVENA', 'PRIMARY', 'GIRLS'' SCHOOL', 'GOVERNMENT-AIDED SCH', 'SOUTH', NULL, '/assets/schools/Singapore Chinese Girls.png'),
('SINGAPORE CHINESE GIRLS'' SCHOOL', '190 DUNEARN ROAD', 'STEVENS MRT', 'NOVENA', 'SECONDARY (S1-S4)', 'GIRLS'' SCHOOL', 'INDEPENDENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Singapore Chinese Girls.png'),
('SINGAPORE SPORTS SCHOOL', '1 Champions Way', 'Woodlands South MRT', 'WOODLANDS', 'MIXED LEVEL (S1-S5, JC1-JC2)', 'CO-ED SCHOOL', 'SPECIALISED INDEPENDENT SCHOOL', 'NORTH', NULL, '/assets/schools/Singapore Sports School.png'),
('SOUTH VIEW PRIMARY SCHOOL', '6 Choa Chu Kang Central', 'Choa Chu Kang MRT Station', 'CHOA CHU KANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/South View Primary School.png'),
('SPECTRA SECONDARY SCHOOL', '1 WOODLANDS DRIVE 64', 'ADMIRALTY', 'WOODLANDS', 'SECONDARY (S1-S4)', 'CO-ED SCHOOL', 'SPECIALISED SCHOOL', 'NORTH', NULL, '/assets/schools/Spectra Secondary School.png'),
('SPRINGDALE PRIMARY SCHOOL', '71 Anchorvale Link', 'Sengkang Station (NE16)', 'SENG KANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Springdale Primary School.png'),
('SPRINGFIELD SECONDARY SCHOOL', '30 TAMPINES AVENUE 8', 'TAMPINES MRT, TAMPINES WEST MRT', 'TAMPINES', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Springfield Secondary School.png'),
('ST ANDREW''S SCHOOL (JUNIOR)', '2 FRANCIS THOMAS DRIVE', 'Potong Pasir, Toa Payoh', 'TOA PAYOH', 'PRIMARY', 'BOYS'' SCHOOL', 'GOVERNMENT-AIDED SCH', 'SOUTH', NULL, '/assets/schools/St Andrew.png'),
('ST ANDREW''S SCHOOL (SECONDARY)', '15 FRANCIS THOMAS DRIVE', 'POTONG PASIR MRT', 'TOA PAYOH', 'SECONDARY (S1-S5)', 'BOYS'' SCHOOL', 'GOVERNMENT-AIDED SCH', 'SOUTH', NULL, '/assets/schools/St Andrew.png'),
('ST. ANDREW''S JUNIOR COLLEGE', '5 Sorby Adams Drive', 'Potong Pasir NE10', 'TOA PAYOH', 'JUNIOR COLLEGE', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'SOUTH', NULL, '/assets/schools/St. Andrew.png'),
('ST. ANTHONY''S CANOSSIAN PRIMARY SCHOOL', '1602 BEDOK NORTH AVE 4', 'Bedok MRT', 'BEDOK', 'PRIMARY', 'GIRLS'' SCHOOL', 'GOVERNMENT-AIDED SCH', 'EAST', NULL, '/assets/schools/St. Anthony.png'),
('ST. ANTHONY''S CANOSSIAN SECONDARY SCHOOL', '1600 BEDOK NORTH AVENUE 4', 'BEDOK MRT, BEDOK RESERVOIR MRT', 'BEDOK', 'SECONDARY (S1-S5)', 'GIRLS'' SCHOOL', 'GOVERNMENT-AIDED SCH', 'EAST', NULL, '/assets/schools/St. Anthony.png'),
('ST. ANTHONY''S PRIMARY SCHOOL', '30 Bukit Batok St 32', 'Bukit Gombak MRT Station', 'BUKIT BATOK', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'WEST', NULL, '/assets/schools/St. Anthony.png'),
('ST. GABRIEL''S PRIMARY SCHOOL', '220 Lorong Chuan', 'Lor Chuan MRT Station (Circle Line)', 'SERANGOON', 'PRIMARY', 'BOYS'' SCHOOL', 'GOVERNMENT-AIDED SCH', 'SOUTH', NULL, '/assets/schools/St. Gabriel.png'),
('ST. GABRIEL''S SECONDARY SCHOOL', '24 SERANGOON AVENUE 1', 'SERANGOON MRT', 'SERANGOON', 'SECONDARY (S1-S5)', 'BOYS'' SCHOOL', 'GOVERNMENT-AIDED SCH', 'SOUTH', NULL, '/assets/schools/St. Gabriel.png'),
('ST. HILDA''S PRIMARY SCHOOL', '2 Tampines Ave 3', 'Tampines West, Tampines Central', 'TAMPINES', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'EAST', NULL, '/assets/schools/St. Hilda.png'),
('ST. HILDA''S SECONDARY SCHOOL', '2 TAMPINES STREET 82', 'TAMPINES MRT, TAMPINES WEST MRT', 'TAMPINES', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'EAST', NULL, '/assets/schools/St. Hilda.png'),
('ST. JOSEPH''S INSTITUTION', '38 MALCOLM ROAD', 'STEVENS MRT', 'NOVENA', 'MIXED LEVEL (S1-JC2)', 'CO-ED SCHOOL', 'INDEPENDENT SCHOOL', 'SOUTH', NULL, '/assets/schools/St. Joseph.png'),
('ST. JOSEPH''S INSTITUTION JUNIOR', '3 ESSEX ROAD', 'Novena', 'NOVENA', 'PRIMARY', 'BOYS'' SCHOOL', 'GOVERNMENT-AIDED SCH', 'SOUTH', NULL, '/assets/schools/St. Joseph.png'),
('ST. MARGARET''S SCHOOL (PRIMARY)', '136 Sophia Road', 'Little India MRT Station (NE7/DT12); Dhoby Ghaut MRT Station (NS24/NE6/CC1)', 'CENTRAL', 'PRIMARY', 'GIRLS'' SCHOOL', 'GOVERNMENT-AIDED SCH', 'SOUTH', NULL, '/assets/schools/St. Margaret.png'),
('ST. MARGARET''S SCHOOL (SECONDARY)', '111 FARRER ROAD', 'FARRER ROAD MRT', 'BUKIT TIMAH', 'SECONDARY (S1-S5)', 'GIRLS'' SCHOOL', 'GOVERNMENT-AIDED SCH', 'SOUTH', NULL, '/assets/schools/St. Margaret.png'),
('ST. PATRICK''S SCHOOL', '490 EAST COAST ROAD', 'MARINE TERRACE MRT (TEL)', 'BEDOK', 'SECONDARY (S1-S5)', 'BOYS'' SCHOOL', 'GOVERNMENT-AIDED SCH', 'EAST', NULL, '/assets/schools/St. Patrick.png'),
('ST. STEPHEN''S SCHOOL', '20 SIGLAP VIEW', 'Kembangan MRT Station', 'BEDOK', 'PRIMARY', 'BOYS'' SCHOOL', 'GOVERNMENT-AIDED SCH', 'EAST', NULL, '/assets/schools/St. Stephen.png'),
('SWISS COTTAGE SECONDARY SCHOOL', '3 BUKIT BATOK STREET 34', 'BUKIT GOMBAK MRT', 'BUKIT BATOK', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Swiss Cottage Secondary School.png'),
('TAMPINES MERIDIAN JUNIOR COLLEGE', '21 Pasir Ris Street 71', 'Pasir Ris MRT Station', 'PASIR RIS', 'JUNIOR COLLEGE', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Tampines Meridian Junior College.png'),
('TAMPINES NORTH PRIMARY SCHOOL', '30 TAMPINES AVENUE 9', 'Tampines MRT', 'TAMPINES', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Tampines North Primary School.png'),
('TAMPINES PRIMARY SCHOOL', '250 TAMPINES STREET 12', 'Tampines MRT', 'TAMPINES', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Tampines Primary School.png'),
('TAMPINES SECONDARY SCHOOL', '252 TAMPINES ST 12', 'TAMPINES MRT', 'TAMPINES', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Tampines Secondary School.png'),
('TANJONG KATONG GIRLS'' SCHOOL', '20 Dunman Lane', 'PAYA LEBAR MRT, DAKOTA MRT', 'MARINE PARADE', 'SECONDARY (S1-S4)', 'GIRLS'' SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Tanjong Katong Girls.png'),
('TANJONG KATONG PRIMARY SCHOOL', '10 Seraya Road', 'na', 'MARINE PARADE', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Tanjong Katong Primary School.png'),
('TANJONG KATONG SECONDARY SCHOOL', '130 HAIG ROAD', 'PAYA LEBAR MRT, DAKOTA MRT', 'MARINE PARADE', 'SECONDARY (S1-S4)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Tanjong Katong Secondary School.png'),
('TAO NAN SCHOOL', '49 MARINE CRESCENT', 'Marine Parade, Marine Terrace', 'MARINE PARADE', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'EAST', NULL, '/assets/schools/Tao Nan School.png'),
('TECK GHEE PRIMARY SCHOOL', '1 ANG MO KIO STREET 32', 'Ang Mo Kio & Bishan', 'ANG MO KIO', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Teck Ghee Primary School.png'),
('TECK WHYE PRIMARY SCHOOL', '11 TECK WHYE WALK', 'Choa Chu Kang MRT & LRT', 'CHOA CHU KANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Teck Whye Primary School.png'),
('TELOK KURAU PRIMARY SCHOOL', '50 BEDOK RESERVOIR RD', 'Kaki Bukit MRT (nearest)', 'BEDOK', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Telok Kurau Primary School.png'),
('TEMASEK JUNIOR COLLEGE', '2 Tampines Avenue 9', 'TAMPINES EAST MRT', 'TAMPINES', 'MIXED LEVEL (S1-JC2)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Temasek Junior College.png'),
('TEMASEK PRIMARY SCHOOL', '501 BEDOK SOUTH AVE 3', 'Tanah Merah MRT', 'BEDOK', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Temasek Primary School.png'),
('TEMASEK SECONDARY SCHOOL', '600 UPPER EAST COAST ROAD', 'BEDOK MRT, TANAH MERAH MRT', 'BEDOK', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Temasek Secondary School.png'),
('TOWNSVILLE PRIMARY SCHOOL', '3 ANG MO KIO AVE 10', 'Bishan MRT, Ang Mo Kio MRT Stations', 'ANG MO KIO', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Townsville Primary School.png'),
('UNITY PRIMARY SCHOOL', '21 CHOA CHU KANG CRESCENT', 'Yew Tee MRT', 'CHOA CHU KANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Unity Primary School.png'),
('UNITY SECONDARY SCHOOL', '20 CHOA CHU KANG STREET 62', 'YEW TEE MRT', 'CHOA CHU KANG', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Unity Secondary School.png'),
('VALOUR PRIMARY SCHOOL', '49 Punggol Central', 'na', 'PUNGGOL', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Valour Primary School.png'),
('VICTORIA JUNIOR COLLEGE', '20 MARINE VISTA', 'Nearest MRT Stations: Marine Terrace, Kembangan, Eunos', 'BEDOK', 'JUNIOR COLLEGE', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Victoria Junior College.png'),
('VICTORIA SCHOOL', '2 SIGLAP LINK', 'SIGLAP, BEDOK MRT, PAYA LEBAR MRT', 'BEDOK', 'SECONDARY (S1-S4)', 'BOYS'' SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Victoria School.png'),
('WATERWAY PRIMARY SCHOOL', '70 Punggol Drive', 'Kadaloor LRT Station', 'PUNGGOL', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Waterway Primary School.png'),
('WELLINGTON PRIMARY SCHOOL', '10 WELLINGTON CIRCLE', 'Sembawang MRT', 'SEMBAWANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Wellington Primary School.png'),
('WEST GROVE PRIMARY SCHOOL', '1 JURONG WEST ST 72', 'Boon Lay MRT', 'JURONG WEST', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/West Grove Primary School.png'),
('WEST SPRING PRIMARY SCHOOL', '60 Bukit Panjang Ring Road', 'Jelapang LRT', 'BUKIT PANJANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/West Spring Primary School.png'),
('WEST SPRING SECONDARY SCHOOL', '61 SENJA ROAD', 'BUKIT PANJANG MRT, JELAPANG LRT, SENJA LRT', 'BUKIT PANJANG', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/West Spring Secondary School.png'),
('WEST VIEW PRIMARY SCHOOL', '31 SENJA ROAD', 'Bukit Panjang MRT, SENJA LRT (A13)', 'BUKIT PANJANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/West View Primary School.png'),
('WESTWOOD PRIMARY SCHOOL', '1 Jurong West Street 73', 'Boon Lay MRT Station', 'JURONG WEST', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Westwood Primary School.png'),
('WESTWOOD SECONDARY SCHOOL', '11 JURONG WEST STREET 25', 'BOON LAY MRT', 'JURONG WEST', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Westwood Secondary School.png'),
('WHITE SANDS PRIMARY SCHOOL', '2 PASIR RIS ST 11', 'Pasir Ris MRT Station', 'PASIR RIS', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/White Sands Primary School.png'),
('WHITLEY SECONDARY SCHOOL', '30 BISHAN STREET 24', 'BISHAN MRT, MARYMOUNT MRT', 'BISHAN', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Whitley Secondary School.png'),
('WOODGROVE PRIMARY SCHOOL', '2 WOODLANDS DRIVE 14', 'Woodlands MRT Station', 'WOODLANDS', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Woodgrove Primary School.png'),
('WOODGROVE SECONDARY SCHOOL', '3 WOODLANDS AVENUE 6', 'WOODLANDS MRT, WOODLANDS SOUTH MRT', 'WOODLANDS', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Woodgrove Secondary School.png'),
('WOODLANDS PRIMARY SCHOOL', '10 WOODLANDS DRIVE 50', 'Woodlands', 'WOODLANDS', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Woodlands Primary School.png'),
('WOODLANDS RING PRIMARY SCHOOL', '11 WOODLANDS RING ROAD', 'Admiralty MRT Station', 'WOODLANDS', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Woodlands Ring Primary School.png'),
('WOODLANDS RING SECONDARY SCHOOL', '21 WOODLANDS AVENUE 1', 'ADMIRALTY MRT', 'WOODLANDS', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Woodlands Ring Secondary School.png'),
('WOODLANDS SECONDARY SCHOOL', '11 MARSILING ROAD', 'MARSILING MRT, WOODLANDS MRT', 'WOODLANDS', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Woodlands Secondary School.png'),
('XINGHUA PRIMARY SCHOOL', '45 HOUGANG AVENUE 1', 'Kovan MRT Station', 'HOUGANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Xinghua Primary School.png'),
('XINGNAN PRIMARY SCHOOL', '5 JURONG WEST STREET 91', 'Pioneer MRT Station', 'JURONG WEST', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Xingnan Primary School.png'),
('XINMIN PRIMARY SCHOOL', '9 HOUGANG AVENUE 8', 'na', 'HOUGANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Xinmin Primary School.png'),
('XINMIN SECONDARY SCHOOL', '11 HOUGANG AVENUE 8', 'HOUGANG MRT', 'HOUGANG', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Xinmin Secondary School.png'),
('XISHAN PRIMARY SCHOOL', '8 YISHUN STREET 21', 'Alight at Yishun MRT Station', 'YISHUN', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Xishan Primary School.png'),
('YANGZHENG PRIMARY SCHOOL', '15 SERANGOON AVENUE 3', 'Serangoon Station', 'SERANGOON', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Yangzheng Primary School.png'),
('YEW TEE PRIMARY SCHOOL', '10 CHOA CHU KANG ST 64', 'Yew Tee MRT Station', 'CHOA CHU KANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Yew Tee Primary School.png'),
('YIO CHU KANG PRIMARY SCHOOL', '1 HOUGANG STREET 51', 'Hougang MRT Station; Yio Chu Kang MRT Station', 'HOUGANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Yio Chu Kang Primary School.png'),
('YIO CHU KANG SECONDARY SCHOOL', '3063 ANG MO KIO AVENUE 5', 'YIO CHU KANG MRT', 'ANG MO KIO', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Yio Chu Kang Secondary School.png'),
('YISHUN INNOVA JUNIOR COLLEGE', '3 YISHUN RING ROAD', 'Yishun, Khatib', 'YISHUN', 'JUNIOR COLLEGE', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Yishun Innova Junior College.png'),
('YISHUN PRIMARY SCHOOL', '500 YISHUN RING ROAD', 'Yishun', 'YISHUN', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Yishun Primary School.png'),
('YISHUN SECONDARY SCHOOL', '4 YISHUN STREET 71', 'YISHUN MRT, KHATIB MRT', 'YISHUN', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Yishun Secondary School.png'),
('YISHUN TOWN SECONDARY SCHOOL', '6 YISHUN STREET 21', 'YISHUN MRT', 'YISHUN', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'NORTH', NULL, '/assets/schools/Yishun Town Secondary School.png'),
('YU NENG PRIMARY SCHOOL', '56 BEDOK NORTH ST 3', 'Bedok MRT Station (East-West Line), Bedok Reservoir MRT STation (Downtown line)', 'BEDOK', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Yu Neng Primary School.png'),
('YUAN CHING SECONDARY SCHOOL', '103 YUAN CHING ROAD', 'LAKESIDE MRT', 'JURONG WEST', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Yuan Ching Secondary School.png'),
('YUHUA PRIMARY SCHOOL', '158 JURONG EAST STREET 24', 'Jurong East, Bukit Batok', 'JURONG EAST', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Yuhua Primary School.png'),
('YUHUA SECONDARY SCHOOL', '35 JURONG WEST STREET 41', 'LAKESIDE MRT', 'JURONG WEST', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Yuhua Secondary School.png'),
('YUMIN PRIMARY SCHOOL', '3 TAMPINES STREET 21', 'Tampines MRT Station', 'TAMPINES', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Yumin Primary School.png'),
('YUSOF ISHAK SECONDARY SCHOOL', '8 SUMANG WALK', 'PUNGGOL MRT', 'PUNGGOL', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'EAST', NULL, '/assets/schools/Yusof Ishak Secondary School.png'),
('YUYING SECONDARY SCHOOL', '47 HOUGANG AVENUE 1', 'KOVAN MRT, SERANGOON MRT, HOUGANG MRT', 'HOUGANG', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT-AIDED SCH', 'SOUTH', NULL, '/assets/schools/Yuying Secondary School.png'),
('ZHANGDE PRIMARY SCHOOL', '51 Jalan Membina', 'Tiong Bahru MRT Station', 'BUKIT MERAH', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Zhangde Primary School.png'),
('ZHENGHUA PRIMARY SCHOOL', '9 Fajar Road', 'LRT: Fajar Station', 'BUKIT PANJANG', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Zhenghua Primary School.png'),
('ZHENGHUA SECONDARY SCHOOL', '62 Bukit Panjang Ring Road', 'JELAPANG LRT', 'BUKIT PANJANG', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'WEST', NULL, '/assets/schools/Zhenghua Secondary School.png'),
('ZHONGHUA PRIMARY SCHOOL', '12 SERANGOON AVENUE 4', 'Ang Mo Kio MRT, Bishan MRT, Serangoon MRT', 'SERANGOON', 'PRIMARY', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Zhonghua Primary School.png'),
('ZHONGHUA SECONDARY SCHOOL', '13 SERANGOON AVENUE 3', 'SERANGOON MRT', 'SERANGOON', 'SECONDARY (S1-S5)', 'CO-ED SCHOOL', 'GOVERNMENT SCHOOL', 'SOUTH', NULL, '/assets/schools/Zhonghua Secondary School.png');

-- Normalize logo URLs to the actual files present under tcc/public/assets/schools.
-- Any school without a matching asset is left as NULL to avoid broken image requests.
UPDATE schools
SET logo_url = CASE school_name
  WHEN 'ADMIRALTY SECONDARY SCHOOL' THEN '/assets/schools/secondary/Logo_Admiralty Secondary.png'
  WHEN 'AHMAD IBRAHIM PRIMARY SCHOOL' THEN '/assets/schools/primary/Logo_Ahmad Ibrahim Primary.png'
  WHEN 'AHMAD IBRAHIM SECONDARY SCHOOL' THEN '/assets/schools/secondary/Logo_Ahmad Ibrahim Secondary School.png'
  WHEN 'AI TONG SCHOOL' THEN '/assets/schools/primary/Logo_Ai Tong Primary.png'
  WHEN 'ANCHOR GREEN PRIMARY SCHOOL' THEN '/assets/schools/primary/Logo_Anchor Green Primary.png'
  WHEN 'ANDERSON PRIMARY SCHOOL' THEN '/assets/schools/primary/Logo_Anderson Primary.png'
  WHEN 'ANDERSON SECONDARY SCHOOL' THEN '/assets/schools/secondary/Logo_ Anderson Secondary School.png'
  WHEN 'ANDERSON SERANGOON JUNIOR COLLEGE' THEN '/assets/schools/jc/Logo_Anderson Serangoon Junior College.png'
  WHEN 'ANG MO KIO PRIMARY SCHOOL' THEN '/assets/schools/primary/Logo_Ang Mo Kio Primary.png'
  WHEN 'ANG MO KIO SECONDARY SCHOOL' THEN '/assets/schools/secondary/Logo_Ang Mo Kio Secondary School.png'
  WHEN 'ANGLICAN HIGH SCHOOL' THEN '/assets/schools/secondary/Logo_Anglican High School.png'
  WHEN 'ANGLO-CHINESE JUNIOR COLLEGE' THEN '/assets/schools/jc/Logo_Anglo Chinese Junior College.png'
  WHEN 'ANGLO-CHINESE SCHOOL (BARKER ROAD)' THEN '/assets/schools/secondary/Logo_Anglo Chinese School.png'
  WHEN 'ANGLO-CHINESE SCHOOL (JUNIOR)' THEN '/assets/schools/primary/Logo_Anglo Chinese (Junior) and Primary.png'
  WHEN 'ANGSANA PRIMARY SCHOOL' THEN '/assets/schools/primary/Logo_Angsana Primary.png'
  WHEN 'ASSUMPTION ENGLISH SCHOOL' THEN '/assets/schools/secondary/Logo_Assumption English Secondary School.png'
  WHEN 'ASSUMPTION PATHWAY SCHOOL' THEN '/assets/schools/secondary/Logo_Assumption Pathway School.png'
  WHEN 'BARTLEY SECONDARY SCHOOL' THEN '/assets/schools/secondary/Logo_Bartley Secondary.png'
  WHEN 'BEACON PRIMARY SCHOOL' THEN '/assets/schools/primary/Logo_Beacon Primary.png'
  WHEN 'BEATTY SECONDARY SCHOOL' THEN '/assets/schools/secondary/Logo_Beatty Secondary.png'
  WHEN 'BEDOK GREEN PRIMARY SCHOOL' THEN '/assets/schools/primary/Logo_Bedok Green Primary.png'
  WHEN 'BEDOK GREEN SECONDARY SCHOOL' THEN '/assets/schools/secondary/Logo_Bedok Green Secondary.png'
  WHEN 'BEDOK SOUTH SECONDARY SCHOOL' THEN '/assets/schools/secondary/Logo_Bedok South Secondary.png'
  WHEN 'BEDOK VIEW SECONDARY SCHOOL' THEN '/assets/schools/secondary/Logo_Bedok View Secondary.png'
  WHEN 'BENDEMEER SECONDARY SCHOOL' THEN '/assets/schools/secondary/Logo_Bendemeer Secondary.png'
  WHEN 'BLANGAH RISE PRIMARY SCHOOL' THEN '/assets/schools/primary/Logo_Blangah Rise Primary.png'
  WHEN 'BOON LAY GARDEN PRIMARY SCHOOL' THEN '/assets/schools/primary/Logo_Boon Lay Garden Primary.png'
  WHEN 'BOON LAY SECONDARY SCHOOL' THEN '/assets/schools/secondary/Logo_Boon Lay Secondary.png'
  WHEN 'BOWEN SECONDARY SCHOOL' THEN '/assets/schools/secondary/Logo_Bowen Secondary.png'
  WHEN 'BUKIT BATOK SECONDARY SCHOOL' THEN '/assets/schools/secondary/Logo_Bukit Batok Secondary.jpg'
  WHEN 'BUKIT MERAH SECONDARY SCHOOL' THEN '/assets/schools/secondary/Logo_Bukit Merah Secondary.png'
  WHEN 'BUKIT PANJANG PRIMARY SCHOOL' THEN '/assets/schools/primary/Logo_Bukit Panjang Primary.png'
  WHEN 'BUKIT VIEW PRIMARY SCHOOL' THEN '/assets/schools/primary/Logo_Bukit View Primary.png'
  WHEN 'CANBERRA PRIMARY SCHOOL' THEN '/assets/schools/primary/Logo_Canberra Primary.png'
  WHEN 'CANOSSA CATHOLIC PRIMARY SCHOOL' THEN '/assets/schools/primary/Logo_Canossa Catholic Primary.png'
  WHEN 'CANTONMENT PRIMARY SCHOOL' THEN '/assets/schools/primary/Logo_Cantonment Primary.png'
  WHEN 'CASUARINA PRIMARY SCHOOL' THEN '/assets/schools/primary/Logo_Casuarina Primary.png'
  WHEN 'CATHOLIC JUNIOR COLLEGE' THEN '/assets/schools/jc/Logo_Catholic Junior College.png'
  WHEN 'CEDAR PRIMARY SCHOOL' THEN '/assets/schools/primary/Logo_Cedar Primary.png'
  WHEN 'CHANGKAT PRIMARY SCHOOL' THEN '/assets/schools/primary/Logo_Changkat Primary.png'
  WHEN 'CHIJ (KATONG) PRIMARY' THEN '/assets/schools/primary/Logo_CHIJ Katong Primary.png'
  WHEN 'CHONGFU SCHOOL' THEN '/assets/schools/primary/Logo_ChongFu Primary.png'
  WHEN 'CHONGZHENG PRIMARY SCHOOL' THEN '/assets/schools/primary/Logo_Chongzheng Primary.png'
  WHEN 'CHUA CHU KANG PRIMARY SCHOOL' THEN '/assets/schools/primary/Logo_Chua Chu Kang Primary.png'
  WHEN 'CLEMENTI PRIMARY SCHOOL' THEN '/assets/schools/primary/Logo_Clementi Primary.png'
  WHEN 'COMPASSVALE PRIMARY SCHOOL' THEN '/assets/schools/primary/Logo_Compassvale Primary.png'
  WHEN 'CORPORATION PRIMARY SCHOOL' THEN '/assets/schools/primary/Logo_Corporation Primary.png'
  WHEN 'CRESCENT GIRLS'' SCHOOL' THEN '/assets/schools/secondary/Logo_Crescent Girls.png'
  WHEN 'CREST SECONDARY SCHOOL' THEN '/assets/schools/secondary/Logo_Crest Secondary.png'
  WHEN 'DAMAI PRIMARY SCHOOL' THEN '/assets/schools/primary/Logo_Damai Primary.png'
  WHEN 'DAMAI SECONDARY SCHOOL' THEN '/assets/schools/secondary/Logo_Damai Secondary.png'
  WHEN 'DAZHONG PRIMARY SCHOOL' THEN '/assets/schools/primary/Logo_Dazhong Primary.png'
  WHEN 'DE LA SALLE SCHOOL' THEN '/assets/schools/primary/Logo_De La Salle Primary.png'
  WHEN 'DEYI SECONDARY SCHOOL' THEN '/assets/schools/secondary/Logo_Deyi Secondary.png'
  WHEN 'DUNEARN SECONDARY SCHOOL' THEN '/assets/schools/secondary/Logo_Dunearn Secondary.png'
  WHEN 'DUNMAN SECONDARY SCHOOL' THEN '/assets/schools/secondary/Logo_Dunman Secondary.png'
  WHEN 'EAST SPRING PRIMARY SCHOOL' THEN '/assets/schools/primary/Logo_East Spring Primary.png'
  WHEN 'EAST SPRING SECONDARY SCHOOL' THEN '/assets/schools/secondary/Logo_East Spring Secondary.png'
  WHEN 'EDGEFIELD PRIMARY SCHOOL' THEN '/assets/schools/primary/Logo_Edgefield Primary.png'
  WHEN 'EDGEFIELD SECONDARY SCHOOL' THEN '/assets/schools/secondary/Logo_Edgefield Secondary.png'
  WHEN 'ELIAS PARK PRIMARY SCHOOL' THEN '/assets/schools/primary/Logo_Elias Park Primary.png'
  WHEN 'ENDEAVOUR PRIMARY SCHOOL' THEN '/assets/schools/primary/Logo_Endeavour Primary.png'
  WHEN 'EUNOIA JUNIOR COLLEGE' THEN '/assets/schools/jc/Logo_Eunoia Junior College.png'
  WHEN 'EVERGREEN PRIMARY SCHOOL' THEN '/assets/schools/primary/Logo_Evergreen Primary.png'
  WHEN 'EVERGREEN SECONDARY SCHOOL' THEN '/assets/schools/secondary/Logo_Evergreen Secondary.png'
  WHEN 'FAIRFIELD METHODIST SCHOOL (PRIMARY)' THEN '/assets/schools/primary/Logo_Fairfield Methodist Primary.png'
  WHEN 'FAIRFIELD METHODIST SCHOOL (SECONDARY)' THEN '/assets/schools/secondary/Logo_Fairfield Methodist School Secondary.png'
  WHEN 'FARRER PARK PRIMARY SCHOOL' THEN '/assets/schools/primary/Logo_Farrer Park Primary.png'
  WHEN 'FENGSHAN PRIMARY SCHOOL' THEN '/assets/schools/primary/Logo_Fengshan Primary.png'
  WHEN 'FERN GREEN PRIMARY SCHOOL' THEN '/assets/schools/primary/Logo_Fern Green Primary.png'
  WHEN 'FERNVALE PRIMARY SCHOOL' THEN '/assets/schools/primary/Logo_Fernvale Primary.png'
  WHEN 'FIRST TOA PAYOH PRIMARY SCHOOL' THEN '/assets/schools/primary/Logo_ First Toa Payoh Primary.png'
  WHEN 'FUHUA SECONDARY SCHOOL' THEN '/assets/schools/secondary/Logo_Fuhua Secondary.png'
  WHEN 'GAN ENG SENG SCHOOL' THEN '/assets/schools/secondary/Logo_Gan Eng Seng.png'
  WHEN 'GEYLANG METHODIST SCHOOL (SECONDARY)' THEN '/assets/schools/secondary/Logo_Geylang Methodist Secondary.png'
  WHEN 'GREENDALE SECONDARY SCHOOL' THEN '/assets/schools/secondary/Logo_Greendale Secondary.png'
  WHEN 'GREENRIDGE SECONDARY SCHOOL' THEN '/assets/schools/secondary/Logo_Greenridge Secondary.png'
  WHEN 'GUANGYANG SECONDARY SCHOOL' THEN '/assets/schools/secondary/Logo_Guangyang Secondary.png'
  WHEN 'HAI SING CATHOLIC SCHOOL' THEN '/assets/schools/secondary/Logo_Hai Sing Catholic School.png'
  WHEN 'HILLGROVE SECONDARY SCHOOL' THEN '/assets/schools/secondary/Logo_Hillgrove Secondary.png'
  WHEN 'HOLY INNOCENTS'' HIGH SCHOOL' THEN '/assets/schools/secondary/Logo_Holy Innocents High School.png'
  WHEN 'HOUGANG SECONDARY SCHOOL' THEN '/assets/schools/secondary/Logo_Hougang Secondary.png'
  WHEN 'HUA YI SECONDARY SCHOOL' THEN '/assets/schools/secondary/Logo_Hua Yi Secondary.png'
  WHEN 'JUNYUAN SECONDARY SCHOOL' THEN '/assets/schools/secondary/Logo_Junyuan Secondary.png'
  WHEN 'JURONG SECONDARY SCHOOL' THEN '/assets/schools/secondary/Logo_Jurong Secondary.png'
  WHEN 'JURONG WEST SECONDARY SCHOOL' THEN '/assets/schools/secondary/Logo_Jurong West Secondary.png'
  WHEN 'JURONGVILLE SECONDARY SCHOOL' THEN '/assets/schools/secondary/Logo_Jurongville Secondary.png'
  WHEN 'JUYING SECONDARY SCHOOL' THEN '/assets/schools/secondary/Logo_Juying Secondary.png'
  WHEN 'MEE TOH SCHOOL' THEN '/assets/schools/primary/Logo_ Mee Toh School Primary .png'
  WHEN 'KENT RIDGE SECONDARY SCHOOL' THEN '/assets/schools/secondary/Logo_Kent Ridge Secondary.png'
  WHEN 'KRANJI SECONDARY SCHOOL' THEN '/assets/schools/secondary/Logo_Kranji Secondary.png'
  WHEN 'KUO CHUAN PRESBYTERIAN SECONDARY SCHOOL' THEN '/assets/schools/secondary/Logo_Kuo Chuan Presbyterian Secondary.png'
  WHEN 'LAKESIDE PRIMARY SCHOOL' THEN '/assets/schools/primary/Logo_ Lakeside Primary.png'
  WHEN 'LOYANG VIEW SECONDARY SCHOOL' THEN '/assets/schools/secondary/Logo_Loyang View Secondary.png'
  WHEN 'MERIDIAN PRIMARY SCHOOL' THEN '/assets/schools/primary/Logo_ Meridian Primary.png'
  WHEN 'NANYANG JUNIOR COLLEGE' THEN '/assets/schools/jc/Logo_Nanyang Junior College.png'
  WHEN 'TAMPINES MERIDIAN JUNIOR COLLEGE' THEN '/assets/schools/jc/Logo_Tampines Meridian Junior College.png'
  ELSE NULL
END;

-- INSERT INTO users (
--     first_name, 
--     last_name, 
--     full_name, 
--     email, 
--     phone_number, 
--     is_active,
--     role, 
--     number_child, 
--     child_details,
--     school_id
-- )
-- VALUES
-- (
--  'Alice', 'Tan', 'Alice Tan', 'admin1@tcc.org', '+65 9999 9999', TRUE,
--  'admin', 0, '[]'::jsonb, NULL
-- ),
-- (
--  'Ben', 'Lim', 'Ben Lim', 'admin2@tcc.org', '+65 8888 8888', FALSE,
--  'admin', 0, '[]'::jsonb, NULL
-- ),
-- (
--  'Clara', 'Ong', 'Clara Ong', 'parent1@school.edu', '+65 9888 8888', TRUE,
--  'parent', 1, '[{"name":"Child A", "school":1}]'::jsonb,
--  (SELECT school_id FROM schools WHERE school_name = 'ADMIRALTY PRIMARY SCHOOL' LIMIT 1) -- Dynamic Link
-- ),
-- (
--  'Daniel', 'Lee', 'Daniel Lee', 'parent2@school.edu', '+65 8989 9898', TRUE,
--  'parent', 1, '[{"name":"Child B","school":1}]'::jsonb,
--  (SELECT school_id FROM schools WHERE school_name = 'AI TONG SCHOOL' LIMIT 1)
-- ),
-- (
--  'Evelyn', 'Ng', 'Evelyn Ng', 'parent3@school.edu', '+65 9898 8989', TRUE,
--  'parent', 1, '[{"name":"Child C","school":2}]'::jsonb,
--  (SELECT school_id FROM schools WHERE school_name = 'RIVERSIDE SECONDARY SCHOOL' LIMIT 1)
-- );

-- INSERT INTO survey_templates (title, description, schema_json, metadata, owner_id)
-- VALUES
-- (
--   'General Recycling Audit', 
--   'Standard template for tracking student recycling habits.',
--   '{"pages":[{"id":"q1","type":"yes_no","question":"Do you recycle?"}]}', 
--   '{"difficulty":"easy", "tags":["environment","waste"]}',
--   1 -- Owned by Admin Alice
-- ),
-- (
--   'Transport Emission Check',
--   'Template for calculating transport carbon footprint.',
--   '{"pages":[{"id":"q1","type":"multiple_choice","options":["Bus","MRT","Car","Walk"]}]}',
--   '{"difficulty":"medium", "tags":["transport","carbon"]}',
--   1
-- );

-- INSERT INTO surveys (title, description, metadata, schema_json, source_template_id, created_by, status, min_responses, tags)
-- VALUES
-- (
--   'Recycling Habits (May 2026)',   -- Custom Title for this specific run
--   'Student recycling habits for May',
--   '{}',
--   '{
--     "pages": [
--       {
--         "name": "page1",
--         "title": "Initial Questions",
--         "description": "Basic environmental check",
--         "elements": [
--           {
--             "id": "q1",
--             "name": "recycle_question",
--             "type": "boolean",
--             "kind": "single_choice",
--             "title": "Do you recycle?",
--             "isRequired": true
--           }
--         ]
--       }
--     ]
--   }'::jsonb,
--   1, -- Links to "General Recycling Audit" template
--   1,  -- Created by Admin Alice
--   'open',
--   10,
--   '{Recycling, Audit}'
-- ),
-- (
--   'Green Singapore: Parents, it''s your turn!',
--   'Dear Parents,  

-- School uniforms form a significant part of school-related waste unless they are properly reused, recycled or repurposed. In 2022, Singapore''s textile and leather waste amounted to about 254,000 tons, with a recycling rate of only 2%.

-- You can contribute to making Singapore a greener place and to reducing the waste of school uniforms!

-- Share with us your views in this survey about sustainable practices. It will take less than 7 minutes. The survey is run by the social enterprise The Circular Classroom, and was initiated with the support of students from the Singapore Management University (SMU-X Course on Teambuilding and Leadership) starting in 2024.

-- The survey is anonymous. We do neither collect personal data nor data about individual schools. Your participation is voluntary. By participating, you will help contribute to a comprehensive Study Report on Green Practices and School Uniforms. A first analysis of the result was prepared for key stakeholders on time for SG Go Green 2024, including the Ministry of Education and the Ministry of Sustainability and Environment of Singapore, and
-- we are continuously updating the data to better understand mindset and green
-- practices of Singaporeans.

-- Thank you for supporting this survey. Feel free to share the link with other parents in your network. 

-- Best regards,

-- The Circular Classroom Team

-- www.circularclassroom.org',
--   '{"isDirected": true, "tags":["General","Dunman High School","Parents"]}'::jsonb,
--   '{
--     "pages": [
--       {
--         "name": "b4fb3762-3209-4108-a21d-b69b8709852c",
--         "title": "PART A",
--         "elements": [
--           {
--             "kind": "single_choice",
--             "name": "text_7c250478",
--             "type": "radiogroup",
--             "title": "I am a parent/guardian of",
--             "choices": [
--               {"text": "1 child","value": "1 child"},
--               {"text": "2 children","value": "2 children"},
--               {"text": "3 children","value": "3 children"},
--               {"text": "4 children","value": "4 children"},
--               {"text": "5 or more children","value": "5 or more children"}
--             ],
--             "isRequired": true
--           },
--           {
--             "kind": "multi_select",
--             "name": "text_14962d3b",
--             "type": "checkbox",
--             "title": "My child(ren) is/are in the following level(s):",
--             "choices": [
--               {"text":"Nursery / Kindergarten","value":"Nursery / Kindergarten"},
--               {"text":"Primary School","value":"Primary School"},
--               {"text":"Secondary School","value":"Secondary School"},
--               {"text":"Junior College","value":"Junior College"},
--               {"text":"International School (Lower/Middle Level)","value":"International School (Lower/Middle Level)"},
--               {"text":"International School (Upper Level)","value":"International School (Upper Level)"},
--               {"text":"Polytechnic/ITE","value":"Polytechnic/ITE"},
--               {"text":"University","value":"University"},
--               {"text":"Employed/in workforce","value":"Employed/in workforce"}
--             ],
--             "isRequired": true,
--             "description": "Note: You can select more than one option"
--           }
--         ],
--         "description": "GENERAL INFORMATION"
--       },
--       {
--         "name": "c6c9c602-08bd-4358-bd0e-33faf7da761f",
--         "title": "PART B",
--         "elements": [
--           {
--             "kind": "single_choice",
--             "name": "text_58ed386f",
--             "type": "radiogroup",
--             "title": "Are you familiar with the SG Green Plan 2030?",
--             "choices": [
--               {"text":"Yes, very familiar","value":"Yes, very familiar"},
--               {"text":"Yes, somewhat familiar","value":"Yes, somewhat familiar"},
--               {"text":"No, not very familiar","value":"No, not very familiar"},
--               {"text":"No, have not heard about it","value":"No, have not heard about it"}
--             ],
--             "isRequired": true
--           },
--           {
--             "kind": "multi_select",
--             "name": "text_1faf9cac",
--             "type": "checkbox",
--             "title": "Where did you hear about the SG Green Plan 2030?",
--             "choices": [
--               {"text":"I have never heard about it","value":"I have never heard about it"},
--               {"text":"At work","value":"At work"},
--               {"text":"At a community event","value":"At a community event"},
--               {"text":"In the news on TV, or (social) media","value":"In the news on TV, or (social) media"},
--               {"text":"Promotion in a mall, at bus stop or MRT station","value":"Promotion in a mall, at bus stop or MRT station"},
--               {"text":"From family & friends","value":"From family & friends"},
--               {"text":"Others","value":"Others"}
--             ],
--             "isRequired": true,
--             "description": "Note: You can select more than one option"
--           }
--         ],
--         "description": "SUSTAINABILITY AND ENVIRONMENTAL EDUCATION IN SINGAPORE "
--       },
--       {
--         "name": "a3591b5b-c4cf-46fb-a149-2895235c5172",
--         "title": "PART C",
--         "elements": [
--           {
--             "kind": "single_choice",
--             "name": "text_bb61f328",
--             "type": "radiogroup",
--             "title": "How would you rate your knowledge of environmental issues and sustainable consumption?",
--             "choices": [
--               {"text":"Very well-informed","value":"Very well-informed"},
--               {"text":"Well informed","value":"Well informed"},
--               {"text":"Somewhat informed","value":"Somewhat informed"},
--               {"text":"Not informed","value":"Not informed"}
--             ],
--             "isRequired": true
--           },
--           {
--             "kind": "single_choice",
--             "name": "text_fa22e821",
--             "type": "radiogroup",
--             "title": "How often do you discuss environment and climate change-related topics with your children?",
--             "choices": [
--               {"text":"Never","value":"Never"},
--               {"text":"Occasionally","value":"Occasionally"},
--               {"text":"Often","value":"Often"},
--               {"text":"Every day","value":"Every day"}
--             ],
--             "isRequired": true
--           }
--         ],
--         "description": "GREEN PRACTICES AND SUSTAINABLE CONSUMPTION"
--       },
--       {
--         "name": "5e3c8934-01d6-4375-ae58-a52082221c41",
--         "title": "PART D",
--         "elements": [
--           {
--             "kind": "single_choice",
--             "name": "text_a84d7c22",
--             "type": "radiogroup",
--             "title": "How many sets of school uniforms and PE attires does your child have at home (or each of your children)?",
--             "choices": [
--               {"text":"4 sets","value":"4 sets"},
--               {"text":"5 sets","value":"5 sets"},
--               {"text":"6 sets","value":"6 sets"},
--               {"text":"7 sets","value":"7 sets"},
--               {"text":"8 sets","value":"8 sets"},
--               {"text":"9 sets","value":"9 sets"},
--               {"text":"More than 10 sets","value":"More than 10 sets"}
--             ],
--             "isRequired": true,
--             "description": "1 set = 1 short/skirt + shirt\nPlease list the number of both Uniform and/or PE sets here. For example, for 2 Uniform sets and 2 PE sets, do mark 4 sets."
--           }
--         ],
--         "description": "SCHOOL UNIFORMS"
--       },
--       {
--         "name": "c544fbe3-cca6-4542-a387-431ea9c45222",
--         "title": "PART E",
--         "elements": [
--           {
--             "kind": "short_text",
--             "name": "text_0716498c",
--             "type": "text",
--             "title": "This survey is anonymous. However, in case you would like to be more engaged in environmental education, for example by joining the Parents in Sustainability Network, please leave your email here:",
--             "inputType": "text",
--             "maxLength": 1000
--           },
--           {
--             "kind": "short_text",
--             "name": "text_ec58add4",
--             "type": "text",
--             "title": "If you have any other feedback or ideas, please let us know here:",
--             "inputType": "text",
--             "maxLength": 1000
--           }
--         ],
--         "description": "OTHER FEEDBACK AND NOTES ON SURVEY"
--       }
--     ]
--   }'::jsonb,
--   NULL,     -- source_template_id
--   1,        -- created_by
--   'draft',
--   30,
--   '{Parents, Sustainability}'
-- ),
-- (
--   'Transport Check (Class 1A)',
--   'Commute methods for Class 1A',
--   '{}',
--   '{
--     "pages": [
--       {
--         "name": "page_transport",
--         "title": "Transportation",
--         "elements": [
--           {
--             "name": "q1",
--             "type": "radiogroup",
--             "kind": "single_choice",
--             "title": "How do you usually travel?",
--             "choices": [
--               { "text": "Bus", "value": "Bus" },
--               { "text": "MRT", "value": "MRT" },
--               { "text": "Car", "value": "Car" },
--               { "text": "Walk", "value": "Walk" }
--             ],
--             "isRequired": true
--           }
--         ]
--       }
--     ]
--   }'::jsonb,
--   2,
--   2,
--   'draft',
--   20,
--   '{Transport, Class 1A}'
-- ),
-- (
--   'Energy Awareness',
--   'Energy usage awareness',
--   '{}',
--   '{
--     "pages": [
--       {
--         "name": "page_rating",
--         "title": "Rating Scale",
--         "elements": [
--           {
--             "id": "q1",
--             "name": "rating_q1",
--             "type": "rating",
--             "kind": "scale",
--             "title": "On a scale of 1 to 5, how would you rate this?",
--             "rateMin": 1,
--             "rateMax": 5,
--             "isRequired": true
--           }
--         ]
--       }
--     ]
--   }'::jsonb,
--   NULL,
--   1,
--   DEFAULT,
--   30,
--   '{Energy}'
-- ),
-- (
--   'Water Conservation',
--   'Water saving habits',
--   '{}',
--   '{
--     "pages": [
--       {
--         "name": "transport_page",
--         "title": "Transportation Information",
--         "elements": [
--           {
--             "id": "q1",
--             "name": "transport_mode",
--             "type": "radiogroup",
--             "kind": "single_choice",
--             "title": "How do you usually travel?",
--             "choices": [
--               { "text": "Bus", "value": "Bus" },
--               { "text": "MRT", "value": "MRT" },
--               { "text": "Car", "value": "Car" },
--               { "text": "Walk", "value": "Walk" }
--             ],
--             "isRequired": true
--           }
--         ]
--       }
--     ]
--   }'::jsonb,
--   NULL,
--   2,
--   'closed',
--   40,
--   '{Water, Conservation}'
-- ),
-- (
--   'Food Waste',
--   'Canteen food waste',
--   '{}',
--   '{
--     "pages": [
--       {
--         "name": "page_text_input",
--         "title": "Feedback",
--         "elements": [
--           {
--             "id": "q1",
--             "name": "text_input_q1",
--             "type": "text",
--             "kind": "short_text",
--             "title": "Please enter your response:",
--             "inputType": "text",
--             "isRequired": true,
--             "maxLength": 1000
--           }
--         ]
--       }
--     ]
--   }'::jsonb,
--   NULL,
--   1,
--   'ready',
--   50,
--   '{Food, Canteen}'
-- );

-- INSERT INTO survey_recipients (survey_id, school_id)
-- VALUES
-- (1, (SELECT school_id FROM schools WHERE school_name = 'ADMIRALTY PRIMARY SCHOOL' LIMIT 1)),
-- (1, (SELECT school_id FROM schools WHERE school_name = 'AI TONG SCHOOL' LIMIT 1)),
-- (2, (SELECT school_id FROM schools WHERE school_name = 'RIVERSIDE SECONDARY SCHOOL' LIMIT 1));

-- INSERT INTO survey_responses (form_id, responses, user_id)
-- VALUES
-- (1, '{"q1":"Yes"}', 3),
-- (1, '{"q1":"No"}', 4),
-- (2, '{"q1":4}', 3),
-- (3, '{"q1":"Yes"}', 4),
-- (4, '{"q1":"Bus"}', 5);

-- -- 1. Insert the "Green Singapore" Survey Entry
-- INSERT INTO surveys (
--     form_id,
--     title,
--     description,
--     status,
--     min_responses,
--     created_at,
--     created_by,
--     survey_type,
--     metadata,
--     schema_json,
--     tags
-- ) VALUES (
--     7,
--     'Green Singapore: Parents, it''s your turn!',
--     'Dear Parents,  

-- School uniforms form a significant part of school-related waste unless they are properly reused, recycled or repurposed. In 2022, Singapore''s textile and leather waste amounted to about 254,000 tons, with a recycling rate of only 2%.

-- You can contribute to making Singapore a greener place and to reducing the waste of school uniforms!

-- Share with us your views in this survey about sustainable practices. It will take less than 7 minutes. The survey is run by the social enterprise The Circular Classroom, and was initiated with the support of students from the Singapore Management University (SMU-X Course on Teambuilding and Leadership) starting in 2024.

-- The survey is anonymous. We do neither collect personal data nor data about individual schools. Your participation is voluntary. By participating, you will help contribute to a comprehensive Study Report on Green Practices and School Uniforms. A first analysis of the result was prepared for key stakeholders on time for SG Go Green 2024, including the Ministry of Education and the Ministry of Sustainability and Environment of Singapore, and
-- we are continuously updating the data to better understand mindset and green
-- practices of Singaporeans.

-- Thank you for supporting this survey. Feel free to share the link with other parents in your network. 

-- Best regards,

-- The Circular Classroom Team

-- www.circularclassroom.org',
--     'open',
--     30,
--     '2026-02-22T22:36:43.820Z',
--     1,
--     'PUBLIC',
--     '{"isDirected": false}'::jsonb,
--     '{"pages": [{"name": "6a9cf551-4e4d-4d10-987f-ee8cd7b1fc48", "title": "PART A", "elements": [{"kind": "single_choice", "name": "text_d9ef953e", "type": "radiogroup", "title": "I am a parent/guardian of", "choices": [{"text": "1 child", "value": "1 child"}, {"text": "2 children", "value": "2 children"}, {"text": "3 children", "value": "3 children"}, {"text": "4 children", "value": "4 children"}, {"text": "5 or more children", "value": "5 or more children"}], "isRequired": true}, {"kind": "multi_select", "name": "text_edc6c65f", "type": "checkbox", "title": "My child(ren) is/are in the following level(s):", "choices": [{"text": "Nursery / Kindergarten", "value": "Nursery / Kindergarten"}, {"text": "Primary School", "value": "Primary School"}, {"text": "Secondary School", "value": "Secondary School"}, {"text": "Junior College", "value": "Junior College"}, {"text": "International School (Lower/Middle Level)", "value": "International School (Lower/Middle Level)"}, {"text": "International School (Upper Level)", "value": "International School (Upper Level)"}, {"text": "Polytechnic/ITE", "value": "Polytechnic/ITE"}, {"text": "University", "value": "University"}, {"text": "Employed/in workforce", "value": "Employed/in workforce"}], "isRequired": true, "description": "Note: You can select more than one option"}], "description": "GENERAL INFORMATION"}, {"name": "26af05c6-20b9-4117-b1b1-56ce8ac8572c", "title": "PART B", "elements": [{"kind": "single_choice", "name": "text_11cd653b", "type": "radiogroup", "title": "Are you familiar with the SG Green Plan 2030?", "choices": [{"text": "Yes, very familiar", "value": "Yes, very familiar"}, {"text": "Yes, somewhat familiar", "value": "Yes, somewhat familiar"}, {"text": "No, not very familiar", "value": "No, not very familiar"}, {"text": "No, haven\u2019t heard about it", "value": "No, haven\u2019t heard about it"}], "isRequired": true}, {"kind": "multi_select", "name": "text_c023b6fb", "type": "checkbox", "title": "Where did you hear about the SG Green Plan 2030?", "choices": [{"text": "I have never heard about it", "value": "I have never heard about it"}, {"text": "At work", "value": "At work"}, {"text": "At a community event", "value": "At a community event"}, {"text": "In the news on TV, or (social) media", "value": "In the news on TV, or (social) media"}, {"text": "Promotion in a mall, at bus stop or MRT station", "value": "Promotion in a mall, at bus stop or MRT station"}, {"text": "From family & friends", "value": "From family & friends"}, {"text": "Other", "value": "Other"}], "isRequired": true, "description": "Note: You can select more than one option"}, {"kind": "multi_select", "name": "text_c1c2dd85", "type": "checkbox", "title": "What do you think the SG Green Plan 2030 is about?", "choices": [{"text": "Building a green, liveable and sustainable home for Singaporeans", "value": "Building a green, liveable and sustainable home for Singaporeans"}, {"text": "Helping businesses to go green", "value": "Helping businesses to go green"}, {"text": "Protecting Singapore against rising sea levels", "value": "Protecting Singapore against rising sea levels"}, {"text": "Protecting Singaporeans against haze", "value": "Protecting Singaporeans against haze"}, {"text": "Reducing waste", "value": "Reducing waste"}], "isRequired": true, "description": "Note: You can select more than one option"}, {"kind": "single_choice", "name": "text_0cc3d257", "type": "radiogroup", "title": "Do you think that individuals and community groups play a significant role in contributing to a zero-waste and carbon neutral nation?", "choices": [{"text": "Yes, a crucial role", "value": "Yes, a crucial role"}, {"text": "Yes, but a limited role", "value": "Yes, but a limited role"}, {"text": "No, it\u2019s the Government\u2019s responsibility", "value": "No, it\u2019s the Government\u2019s responsibility"}], "isRequired": true}, {"kind": "single_choice", "name": "text_b04c7ee7", "type": "radiogroup", "title": "What is the most important factor that contributes to creating a green school?", "choices": [{"text": "Curriculum", "value": "Curriculum"}, {"text": "Infrastructure", "value": "Infrastructure"}, {"text": "Students and Parents engagement in green initiatives", "value": "Students and Parents engagement in green initiatives"}, {"text": "Community Partnerships", "value": "Community Partnerships"}], "isRequired": true}, {"kind": "single_choice", "name": "text_4f9632ed", "type": "radiogroup", "title": "As a parent, are you already involved in supporting green and sustainable initiatives at your child/ren''s school?", "choices": [{"text": "Yes, I am already involved.", "value": "Yes, I am already involved."}, {"text": "No, but I am interested.", "value": "No, but I am interested."}, {"text": "No", "value": "No"}], "isRequired": true}, {"kind": "multi_select", "name": "text_6fd3c71e", "type": "checkbox", "title": "If you answered with YES, in which way would you like to be/are you already involved?", "choices": [{"text": "Donations drives of used items", "value": "Donations drives of used items"}, {"text": "Volunteering to support school\u2019s green initiatives", "value": "Volunteering to support school\u2019s green initiatives"}, {"text": "Spearheading projects with other parents (e.g. Family Eco-Challenge, Upcycling Workshops, Hackathons etc.)", "value": "Spearheading projects with other parents (e.g. Family Eco-Challenge, Upcycling Workshops, Hackathons etc.)"}, {"text": "Spreading awareness on environmental sustainability to students (e.g., giving talks etc.)", "value": "Spreading awareness on environmental sustainability to students (e.g., giving talks etc.)"}, {"text": "Other", "value": "Other"}], "isRequired": false, "description": "Note: You can select more than one option  "}, {"kind": "multi_select", "name": "text_a2bc5383", "type": "checkbox", "title": "If you answered with NO, what prevents you from being more involved?", "choices": [{"text": "Lack of time", "value": "Lack of time"}, {"text": "Lack of interest", "value": "Lack of interest"}, {"text": "Lack of expertise", "value": "Lack of expertise"}, {"text": "Environmental education should be driven by the school", "value": "Environmental education should be driven by the school"}, {"text": "Other", "value": "Other"}], "isRequired": false, "description": "Note: You can select more than one option   "}], "description": "SUSTAINABILITY AND ENVIRONMENTAL EDUCATION IN SINGAPORE"}, {"name": "6f9358a3-0a4d-4bfd-bdd6-cac2c6855cd5", "title": "PART C", "elements": [{"kind": "scale", "name": "text_b948a764", "type": "rating", "title": "How would you rate your knowledge of environmental issues and sustainable consumption?", "rateMax": 4, "rateMin": 1, "rateStep": 1, "isRequired": true, "maxRateDescription": "Very well-informed", "minRateDescription": "Not informed"}, {"kind": "scale", "name": "text_0e052495", "type": "rating", "title": "How often do you discuss environment and climate change-related topics with your children?", "rateMax": 4, "rateMin": 1, "rateStep": 1, "isRequired": true, "maxRateDescription": "Every day", "minRateDescription": "Never"}, {"kind": "multi_select", "name": "text_d371cf82", "type": "checkbox", "title": "Tell us about your green practices and sustainable consumption habits!", "choices": [{"text": "Active member of an environmental grassroot/community initiative", "value": "Active member of an environmental grassroot/community initiative"}, {"text": "Participate from time to time in green community initiatives", "value": "Participate from time to time in green community initiatives"}, {"text": "Buy items from second-hand platforms", "value": "Buy items from second-hand platforms"}, {"text": "Buy locally produced food and products", "value": "Buy locally produced food and products"}, {"text": "Choose products with eco-friendly certifications", "value": "Choose products with eco-friendly certifications"}, {"text": "Buy and use energy-efficient equipment", "value": "Buy and use energy-efficient equipment"}, {"text": "Repair broken electrical or other household items", "value": "Repair broken electrical or other household items"}, {"text": "Reduce meat consumption", "value": "Reduce meat consumption"}, {"text": "Separate recyclables from waste", "value": "Separate recyclables from waste"}, {"text": "Use public transport as main mode of transportation", "value": "Use public transport as main mode of transportation"}, {"text": "Other", "value": "Other"}], "isRequired": true, "description": "Note: You can select more than one option"}, {"kind": "multi_select", "name": "text_c35c3fdf", "type": "checkbox", "title": "What motivates you to adopt sustainable consumption habits?", "choices": [{"text": "Concern for the environment", "value": "Concern for the environment"}, {"text": "Cost savings", "value": "Cost savings"}, {"text": "Health benefits", "value": "Health benefits"}, {"text": "Personal values", "value": "Personal values"}, {"text": "Laws and regulations", "value": "Laws and regulations"}, {"text": "Social pressure", "value": "Social pressure"}], "isRequired": true, "description": "Note: You can select more than one option"}, {"kind": "single_choice", "name": "text_70caa9eb", "type": "radiogroup", "title": "Would you be willing to pay a premium for products that are environmentally friendly or sustainably produced?", "choices": [{"text": "No", "value": "No"}, {"text": "Yes, up to 5%", "value": "Yes, up to 5%"}, {"text": "Yes, up to 10%", "value": "Yes, up to 10%"}, {"text": "Other", "value": "Other"}], "isRequired": true}], "description": "GREEN PRACTICES AND SUSTAINABLE CONSUMPTION"}, {"name": "d4ebf09e-1b6e-4793-9d93-b468390c2bcf", "title": "PART D", "elements": [{"kind": "single_choice", "name": "text_92b20dff", "type": "radiogroup", "title": "How many sets of school uniforms and PE attires does your child have at home (or each of your children)?", "choices": [{"text": "4 sets", "value": "4 sets"}, {"text": "5 sets", "value": "5 sets"}, {"text": "6 sets", "value": "6 sets"}, {"text": "7 sets", "value": "7 sets"}, {"text": "8 sets", "value": "8 sets"}, {"text": "9 sets", "value": "9 sets"}, {"text": "More than 10 sets", "value": "More than 10 sets"}], "isRequired": true, "description": "1 set = 1 short/skirt + shirt\nPlease list the number of both Uniform and/or PE sets here. For example, for 2 Uniform sets and 2 PE sets, do mark 4 sets."}, {"kind": "multi_select", "name": "text_d99f7f6a", "type": "checkbox", "title": "In many cases, school uniforms are passed on to younger siblings. What did you do with the uniforms when your (youngest) child outgrew them or graduated?", "choices": [{"text": "Donated to charity", "value": "Donated to charity"}, {"text": "Gave them to relatives or friends at school", "value": "Gave them to relatives or friends at school"}, {"text": "Gave them to General Office", "value": "Gave them to General Office"}, {"text": "Kept a uniform for memories\u2019 sake", "value": "Kept a uniform for memories\u2019 sake"}, {"text": "Threw away in general waste", "value": "Threw away in general waste"}, {"text": "Used (parts of the) uniform and turned it into something useful (e.g. sewed a bag)", "value": "Used (parts of the) uniform and turned it into something useful (e.g. sewed a bag)"}, {"text": "I don\u2019t remember", "value": "I don\u2019t remember"}, {"text": "My child has not yet outgrown the uniform yet", "value": "My child has not yet outgrown the uniform yet"}], "isRequired": false, "description": "Note: You can select more than one option  "}, {"kind": "single_choice", "name": "text_64a6731c", "type": "radiogroup", "title": "Would you donate old school uniforms for a social and/or environmental cause?", "choices": [{"text": "Yes", "value": "Yes"}, {"text": "No", "value": "No"}], "isRequired": true}, {"kind": "single_choice", "name": "text_ccfbba7b", "type": "radiogroup", "title": "Would you buy a pre-loved (used) school uniform for your child(ren)?", "choices": [{"text": "Yes", "value": "Yes"}, {"text": "No", "value": "No"}], "isRequired": true}, {"kind": "multi_select", "name": "text_a0483108", "type": "checkbox", "title": "If you answered with YES, let us know why", "choices": [{"text": "It is environmentally friendly", "value": "It is environmentally friendly"}, {"text": "I want my child to be a role model in green practices", "value": "I want my child to be a role model in green practices"}, {"text": "It saves costs", "value": "It saves costs"}, {"text": "Other", "value": "Other"}], "isRequired": false, "description": "Note: You can select more than one option"}, {"kind": "multi_select", "name": "text_4197e5df", "type": "checkbox", "title": "If you answered with NO, let us know why", "choices": [{"text": "It is unhygienic", "value": "It is unhygienic"}, {"text": "It might be a hassle to find the correct size", "value": "It might be a hassle to find the correct size"}, {"text": "A second-hand school uniform will not look as nice as a new one", "value": "A second-hand school uniform will not look as nice as a new one"}, {"text": "My child does not want to wear hand-me down clothes from strangers", "value": "My child does not want to wear hand-me down clothes from strangers"}, {"text": "It is culturally not appropriate to buy second-hand school uniforms", "value": "It is culturally not appropriate to buy second-hand school uniforms"}], "isRequired": false, "description": "Note: You can select more than one option"}, {"kind": "single_choice", "name": "text_ee3777ed", "type": "radiogroup", "title": "Would you purchase a product that is made from upcycled school uniforms to support a  social/environmental cause (e.g., tote bag, bucket hat, apron, wallet, etc.)?", "choices": [{"text": "Yes", "value": "Yes"}, {"text": "No", "value": "No"}], "isRequired": false}, {"kind": "single_choice", "name": "text_a5734a36", "type": "radiogroup", "title": "What kind of social cause would you prefer to support in this case?", "choices": [{"text": "Bonding activities for parents from the school", "value": "Bonding activities for parents from the school"}, {"text": "Education activities for vulnerable groups at school and/or in the community", "value": "Education activities for vulnerable groups at school and/or in the community"}, {"text": "Green and sustainable activities at school and/or in the community", "value": "Green and sustainable activities at school and/or in the community"}, {"text": "Inclusion of vulnerable groups and elderly by providing employment", "value": "Inclusion of vulnerable groups and elderly by providing employment"}], "isRequired": false}, {"kind": "scale", "name": "text_389aa67e", "type": "rating", "title": "Do you think it would be useful if your child could learn some handcrafts and lifestyle skills? (e.g., simple stitching techniques with needle and thread, basic design etc.)", "rateMax": 5, "rateMin": 1, "rateStep": 1, "isRequired": true, "maxRateDescription": "Very meaningful", "minRateDescription": "Not useful at all"}], "description": "SCHOOL UNIFORMS"}, {"name": "dcbcbaec-9a25-4975-b30b-7c86785c4ae9", "title": "PART E", "elements": [{"kind": "short_text", "name": "text_6ae73b9c", "type": "text", "title": "This survey is anonymous. However, in case you would like to be more engaged in environmental education, for example by joining the Parents in Sustainability Network, please leave your email here:", "inputType": "text", "maxLength": 1000}, {"kind": "long_text", "name": "text_6b905fcb", "rows": 3, "type": "comment", "title": "If you have any other feedback or ideas, please let us know here:", "autoGrow": true, "maxLength": 3000, "isRequired": false}], "description": "OTHER FEEDBACK AND NOTES ON SURVEY"}]}'::jsonb,
--     '{Green, Sustainability, Survey}'
-- );

-- INSERT INTO survey_responses (form_id, responses, user_id, created_at)
-- VALUES
-- (7, '{
--     "text_d9ef953e": "1 child",
--     "text_edc6c65f": ["Primary School"],
--     "text_11cd653b": "Yes, very familiar",
--     "text_c023b6fb": ["At work", "In the news on TV, or (social) media"],
--     "text_c1c2dd85": ["Building a green, liveable and sustainable home for Singaporeans", "Reducing waste"],
--     "text_0cc3d257": "Yes, a crucial role",
--     "text_b04c7ee7": "Curriculum",
--     "text_4f9632ed": "Yes, I am already involved.",
--     "text_6fd3c71e": ["Donations drives of used items"],
--     "text_b948a764": 4,
--     "text_0e052495": 3,
--     "text_d371cf82": ["Separate recyclables from waste", "Use public transport as main mode of transportation"],
--     "text_c35c3fdf": ["Concern for the environment"],
--     "text_70caa9eb": "Yes, up to 10%",
--     "text_92b20dff": "5 sets",
--     "text_64a6731c": "Yes",
--     "text_ccfbba7b": "Yes",
--     "text_389aa67e": 5
-- }'::jsonb, NULL, NOW()),

-- (7, '{
--     "text_d9ef953e": "2 children",
--     "text_edc6c65f": ["Primary School", "Secondary School"],
--     "text_11cd653b": "Yes, somewhat familiar",
--     "text_c023b6fb": ["From family & friends"],
--     "text_c1c2dd85": ["Helping businesses to go green"],
--     "text_0cc3d257": "Yes, but a limited role",
--     "text_b04c7ee7": "Infrastructure",
--     "text_4f9632ed": "No, but I am interested.",
--     "text_a2bc5383": ["Lack of time"],
--     "text_b948a764": 2,
--     "text_0e052495": 2,
--     "text_d371cf82": ["Buy locally produced food and products"],
--     "text_c35c3fdf": ["Cost savings"],
--     "text_70caa9eb": "No",
--     "text_92b20dff": "8 sets",
--     "text_64a6731c": "Yes",
--     "text_ccfbba7b": "No",
--     "text_389aa67e": 3
-- }'::jsonb, NULL, NOW()),

-- (7, '{
--     "text_d9ef953e": "3 children",
--     "text_edc6c65f": ["Nursery / Kindergarten", "Primary School"],
--     "text_11cd653b": "No, haven’t heard about it",
--     "text_c023b6fb": ["I have never heard about it"],
--     "text_c1c2dd85": ["Reducing waste"],
--     "text_0cc3d257": "No, it’s the Government’s responsibility",
--     "text_b04c7ee7": "Community Partnerships",
--     "text_4f9632ed": "No",
--     "text_a2bc5383": ["Lack of interest"],
--     "text_b948a764": 1,
--     "text_0e052495": 1,
--     "text_d371cf82": ["Other"],
--     "text_c35c3fdf": ["Social pressure"],
--     "text_70caa9eb": "No",
--     "text_92b20dff": "More than 10 sets",
--     "text_64a6731c": "No",
--     "text_ccfbba7b": "No",
--     "text_389aa67e": 1
-- }'::jsonb, NULL, NOW());
