# Contemporary artwork coverage

SQL was not applied. No existing row is updated. No schema, RLS, recommendation, or demo file is changed.

Discovery started from reusable image records, then checked identity, date, artist, and the image response. A museum page that displays a picture was not treated as a license.

## 1. Candidates investigated

89 artwork-level records, plus collection queries that returned no eligible rows.

- 78 Wikimedia Commons files from self-published painting and sculpture categories dated 2000–2023, each with license metadata.
- 24 of those files had the file page read.
- 10 Metropolitan Museum objects dated 2000 or later.
- 1 Smithsonian Open Access object, Ugly Gerry, including its image media record.
- Cleveland Open Access: 0 works created after 1999 with an image. 0 Korean works created after 1944 with an image.
- Art Institute of Chicago: 0 public-domain works with a start date from 2000 through 2026.
- Korean Commons searches: 나혜석, 구본웅, `Paintings_by_South_Korean_artists`, and 1965 paintings tagged Korea.

The live catalog was checked first. None of the accepted titles or artists already exist, so there is no update.

## 2. Accepted

7 new rows. 0 updates.

| Title | Artist | Year | Country | Medium | Source | Reuse | Image check |
| --- | --- | --- | ---: | --- | --- | --- | --- |
| Kryk | Vitaly Dobrovolsky | 2000 | not stated | Painting | Commons `File:Kryk2000.jpg` | PD-self | 200 image/jpeg |
| Le Lys Noir | Marie-Claire Lefébure | 2001 | France | Watercolor | Commons, own file | CC BY 4.0 and GFDL | 200 image/jpeg |
| Le Renard | Marie-Claire Lefébure | 2001 | France | Watercolor | Commons, own file | CC BY 4.0 and GFDL | 200 image/jpeg |
| Altarpiece, Onolzheim | Thomas Gatzemeier | 2002 | Germany | Oil on laminated canvas | Commons, own file | CC BY-SA 3.0 Germany | 200 image/jpeg |
| Inferno, Canto 17 | Ignace Graba | 2003 | Belgium | Painting | Commons, own file | CC BY-SA 3.0 | 200 image/jpeg |
| Derringer and Jessi James | Tomasz Steifer | 2004 | Poland | Oil | Commons, own file | CC BY 2.5, also CC BY-SA 3.0 and GFDL | 200 image/jpeg |
| Ugly Gerry | Ben Doessel and James Lee | 2019 | United States | Digital typeface | Smithsonian Open Access `chndm_2022-2-1`, Cooper Hewitt | CC0 on media `CHSDM-295735_01` | 200 image/jpeg |

No artist has more than two works. Lefébure has two. The others have one.

## 3. Rejected

82 of the 89 artwork-level records were not added. The empty museum queries are additional rejections and are not in that 82.

## 4. Rejection reasons

- Cleveland and the Art Institute do not currently publish an image-backed public-domain artwork from 2000 onward. Cleveland also has no image-backed Korean artwork dated after 1944.
- The ten Met objects are dated 2000 or later, but each sampled record is not public domain, has no primary image, and names a living artist in the rights line.
- 32 Commons files failed the first metadata screen: the license was not a reusable CC or public-domain dedication, the credit was not the artist's own file, the year was missing, the picture was tagged as a mural or street work, or the original was under 700 pixels wide.
- 40 further Commons files passed that screen and were still not inserted. File pages showed a photograph of someone else's mural, sculpture, or painting; an uploader who is not the named artist; a username with no artist name; or two conflicting years. Examples: Sutra-chanting is described as a painting by Uang Chiu-chiang while the license belongs to the uploader. Sunshine and Moon names Caron Bowman while another user took the photograph. Sognatore is a photograph of Eppe de Haan's marble, licensed by the photographer. Montclair Meeting House says both 2022 and 2023. Apolo says both 2023 and 2024.
- Five of those 40 did have an artist self-license, and they were not inserted because the image URL returned HTTP 429 and `text/html` on a repeat check: Samuel Hallaj, Mother and Son (2004, CC BY-SA 4.0); Quim Domene, Varkaus Avenue (2005, CC BY 2.5); Matthias Laurenz Gräff, Jakobssegen (2009, CC BY-SA 4.0); Lo Chan Peng, Eternity Dawn (2021, CC BY-SA 4.0); Evelina Paukstyte, Black Narcissus (2022, CC BY-SA 4.0).
- Further Marie-Claire Lefébure watercolors were left out so one artist does not exceed two works. Entrée fleurie also conflicts between a 2000 description and a 2001 date field.
- Korean post-1945: 나혜석 files are photographs of the artist or a self-portrait of about 1928. 구본웅 did not return his paintings. The South Korean paintings category and the 1965 Korea search returned no files. No 공공누리 type 1 record was found in which the artwork image itself, not only a later photograph, is licensed for reuse.

## 5. Korean post-1945 accepted

0.

The catalog still has one post-1945 Korean row, Paik Nam June, The More, The Better, 1988, with no image. It was not given an image.

## 6. International 2000 or later accepted

7.

## 7. Accepted works by artist, year, country, medium

| Artist | Year | Country | Medium |
| --- | ---: | --- | --- |
| Vitaly Dobrovolsky | 2000 | not stated | Painting |
| Marie-Claire Lefébure | 2001 | France | Watercolor |
| Marie-Claire Lefébure | 2001 | France | Watercolor |
| Thomas Gatzemeier | 2002 | Germany | Oil on laminated canvas |
| Ignace Graba | 2003 | Belgium | Painting |
| Tomasz Steifer | 2004 | Poland | Oil |
| Ben Doessel and James Lee | 2019 | United States | Digital typeface |

Sculpture, installation, and photography did not produce an image whose license belongs to the artwork. The digital work is the Cooper Hewitt typeface.

## 8. Source and reuse license

| Work | Source record | Image URL | License |
| --- | --- | --- | --- |
| Kryk | https://commons.wikimedia.org/wiki/File:Kryk2000.jpg | https://upload.wikimedia.org/wikipedia/commons/6/62/Kryk2000.jpg | PD-self |
| Le Lys Noir | https://commons.wikimedia.org/wiki/File:2001_-_%27Le_Lys_Noir%27_-_Marie-Claire_Lef%C3%A9bure.JPG | https://upload.wikimedia.org/wikipedia/commons/1/13/2001_-_%27Le_Lys_Noir%27_-_Marie-Claire_Lef%C3%A9bure.JPG | CC BY 4.0 and GFDL |
| Le Renard | https://commons.wikimedia.org/wiki/File:2001_-_%27Le_Renard%27_-_Marie-Claire_Lef%C3%A9bure.JPG | https://upload.wikimedia.org/wikipedia/commons/1/1b/2001_-_%27Le_Renard%27_-_Marie-Claire_Lef%C3%A9bure.JPG | CC BY 4.0 and GFDL |
| Altarpiece, Onolzheim | https://commons.wikimedia.org/wiki/File:Thomas_Gatzemeier_Altarbild_Onolzheim_2002_%C3%96l_auf_kaschierter_Leinwand_7,14_m_x_8,50_m.jpg | https://upload.wikimedia.org/wikipedia/commons/2/20/Thomas_Gatzemeier_Altarbild_Onolzheim_2002_%C3%96l_auf_kaschierter_Leinwand_7%2C14_m_x_8%2C50_m.jpg | CC BY-SA 3.0 Germany |
| Inferno, Canto 17 | https://commons.wikimedia.org/wiki/File:Graba%27_schilderij_Inferno_canto_17.jpg | https://upload.wikimedia.org/wikipedia/commons/f/ff/Graba%27_schilderij_Inferno_canto_17.jpg | CC BY-SA 3.0 |
| Derringer and Jessi James | https://commons.wikimedia.org/wiki/File:Derringer_and_jj.jpg | https://upload.wikimedia.org/wikipedia/commons/b/b1/Derringer_and_jj.jpg | CC BY 2.5, also CC BY-SA 3.0 and GFDL |
| Ugly Gerry | Smithsonian Open Access `edanmdm:chndm_2022-2-1` | https://ids.si.edu/ids/download?id=CHSDM-295735_01.jpg | CC0 on that media record |

CC BY and CC BY-SA rows are stored with `is_public_domain = false`. PD-self and CC0 are stored as public domain.

## 9. Period coverage before and after

Counts use the live catalog and the app's period classifiers. Image-backed means `image_url` is present. This SQL is not applied, so "after" is the projection.

Overseas Explore, image-backed:

| Period | Before | After this SQL |
| --- | ---: | ---: |
| 고대 | 139 | 139 |
| 중세 | 59 | 59 |
| 15–17세기 | 210 | 210 |
| 18세기 | 137 | 137 |
| 19세기 | 392 | 392 |
| 20세기 | 51 | 51 |
| 21세기 | 0 | 7 |

국내 Korean buckets, image-backed:

| Period | Before | After this SQL |
| --- | ---: | ---: |
| 선사·고대 | 0 | 0 |
| 삼국시대 | 37 | 37 |
| 통일신라 | 23 | 23 |
| 고려 | 76 | 76 |
| 조선 | 34 | 34 |
| 개항기·대한제국 | 2 | 2 |
| 일제강점기 | 3 | 3 |
| 근현대 | 0 | 0 |

There is 1 Korean post-1945 catalog row and 0 Korean post-1945 images, before and after this file.

## 10. Empty period filters

The Explore period list always shows every bucket. It does not hide a bucket when that bucket has no image-backed works.

After this SQL, 21세기 would no longer be empty. 근현대 would still be empty, and it would still appear in the 국내 period list. No empty period filter should be hidden, because the screen does not hide empty buckets today and this file does not change that screen.
