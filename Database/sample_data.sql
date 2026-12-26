USE bookstore;

INSERT INTO publisher (pub_id, name, address, phone_number) VALUES
(1,'Nile House','12 Fouad St, Alexandria','034800001'),
(2,'Delta Press','5 Tahrir Sq, Cairo','0225700002'),
(3,'Lighthouse Books','88 Corniche Rd, Alexandria','034900003');

INSERT INTO book (isbn, title, pub_id, publication_year, selling_price, category, stock_quantity, threshold) VALUES
('9780000000011','A Short Tour of Physics',1,2019,220,'Science',30,10),
('9780000000028','Cells and Life',2,2021,180,'Science',12,10),
('9780000000035','The Night Sky',3,2017,150,'Science',25,10),
('9780000000042','Seeing Colour',3,2020,260,'Art',30,10),
('9780000000059','Arabic Calligraphy Basics',1,2015,140,'Art',11,10),
('9780000000066','Modern Sculpture',2,2018,210,'Art',20,10),
('9780000000073','Paths of Faith',2,2012,90,'Religion',40,10),
('9780000000080','Stories of the Prophets',1,2016,120,'Religion',35,10),
('9780000000097','World Religions',3,2022,190,'Religion',18,10),
('9780000000103','Alexandria Through Time',1,2018,200,'History',11,10),
('9780000000110','Empires of the River',2,2022,240,'History',28,10),
('9780000000127','The Old Harbour',3,2014,160,'History',22,10),
('9780000000134','Maps and Mountains',3,2023,175,'Geography',26,10),
('9780000000141','Deserts of the World',1,2016,130,'Geography',0,5),
('9780000000158','Rivers and Seas',2,2020,155,'Geography',24,10);

INSERT INTO authors (auth_id, auth_name) VALUES
(1,'Mona Adel'),(2,'Karim Nabil'),(3,'Hany Samir'),(4,'Laila Fathy'),
(5,'Omar Zaki'),(6,'Youssef Amin'),(7,'Salma Raouf'),(8,'Tarek Fouad');

INSERT INTO book_author (book_isbn, auth_id) VALUES
('9780000000011',1),('9780000000028',2),('9780000000028',1),('9780000000035',3),
('9780000000042',4),('9780000000059',5),('9780000000066',4),('9780000000073',6),
('9780000000080',6),('9780000000097',6),('9780000000103',7),('9780000000103',5),
('9780000000110',7),('9780000000127',7),('9780000000134',8),('9780000000141',8),
('9780000000141',3),('9780000000158',8);
