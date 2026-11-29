export type Chapter = { file: string; title: string; number?: string };

export const opening: Chapter[] = [
	{ file: '00a_Opening', title: 'Opening' },
	{ file: '00b_Introduction', title: 'Introduction' }
];

const sermons: Chapter[] = [
	{ file: '01_The_Child_in_the_Midst', title: 'The Child in the Midst', number: '01' },
	{ file: '02_The_Consuming_Fire', title: 'The Consuming Fire', number: '02' },
	{ file: '03_The_Higher_Faith', title: 'The Higher Faith', number: '03' },
	{ file: '04_It_Shall_Not_Be_Forgiven', title: 'It Shall Not Be Forgiven', number: '04' },
	{ file: '05_The_New_Name', title: 'The New Name', number: '05' },
	{ file: '06_The_Heart_with_the_Treasure', title: 'The Heart with the Treasure', number: '06' },
	{ file: '07_The_Temptation_in_the_Wilderness', title: 'The Temptation in the Wilderness', number: '07' },
	{ file: '08_The_Eloi', title: 'The Eloi', number: '08' },
	{ file: '09_The_Hands_of_the_Father', title: 'The Hands of the Father', number: '09' },
	{ file: '10_Love_Thy_Neighbor', title: 'Love Thy Neighbor', number: '10' },
	{ file: '11_Love_Thine_Enemy', title: 'Love Thine Enemy', number: '11' },
	{ file: '12_The_God_of_the_Living', title: 'The God of the Living', number: '12' },
	{ file: '13_The_Way', title: 'The Way', number: '13' },
	{ file: '14_The_Hardness_of_the_Way', title: 'The Hardness of the Way', number: '14' },
	{ file: '15_The_Cause_of_Spiritual_Stupidity', title: 'The Cause of Spiritual Stupidity', number: '15' },
	{ file: '16_The_Word_of_Jesus_on_Prayer', title: 'The Word of Jesus on Prayer', number: '16' },
	{ file: '17_The_Difficulty_Concerning_Prayer', title: 'The Difficulty Concerning Prayer', number: '17' },
	{ file: '18_The_Last_Farthing', title: 'The Last Farthing', number: '18' },
	{ file: '19_Abba_Father', title: 'Abba, Father!', number: '19' },
	{ file: '20_Life', title: 'Life', number: '20' },
	{ file: '21_The_Fear_of_God', title: 'The Fear of God', number: '21' },
	{ file: '22_The_Voice_of_Job', title: 'The Voice of Job', number: '22' },
	{ file: '23_Self_Denial', title: 'Self-Denial', number: '23' },
	{ file: '24_The_Truth_in_Jesus', title: 'The Truth in Jesus', number: '24' },
	{ file: '25_The_Creation_in_Christ', title: 'The Creation in Christ', number: '25' },
	{ file: '26_The_Knowing_of_the_Son', title: 'The Knowing of the Son', number: '26' },
	{ file: '27_The_Mirrors_of_the_Lord', title: 'The Mirrors of the Lord', number: '27' },
	{ file: '28_The_Truth', title: 'The Truth', number: '28' },
	{ file: '29_Freedom', title: 'Freedom', number: '29' },
	{ file: '30_Kingship', title: 'Kingship', number: '30' },
	{ file: '31_Justice', title: 'Justice', number: '31' },
	{ file: '32_Light', title: 'Light', number: '32' },
	{ file: '33_The_Displeasure_of_Jesus', title: 'The Displeasure of Jesus', number: '33' },
	{ file: '34_Righteousness', title: 'Righteousness', number: '34' },
	{ file: '35_The_Final_Unmasking', title: 'The Final Unmasking', number: '35' },
	{ file: '36_The_Inheritance', title: 'The Inheritance', number: '36' }
];

export const series = [
	{ title: 'Series One', chapters: sermons.slice(0, 12) },
	{ title: 'Series Two', chapters: sermons.slice(12, 24) },
	{ title: 'Series Three', chapters: sermons.slice(24, 36) }
];

export const acknowledgements: Chapter = { file: '37_Acknowledgements', title: 'Acknowledgements' };
