const xlsx = require('xlsx');
const path = require('path');

class ExcelReader 
{
    static getTestData(fileName, sheetName)
    {
        const filePath = path.resolve(process.cwd(), 'TestData', fileName);

        const workBook = xlsx.readFile(filePath);
        const workSheet = workBook.Sheets[sheetName];
        
        if(!workSheet) {
            throw new Error(`Worksheet "${sheetName}" not found in file "${fileName}".`);
        };

        const data = xlsx.utils.sheet_to_json(workSheet, {
            defval: '',
            raw: false
        })

        if(data.length === 0) {
            throw new Error(`No data found in worksheet "${sheetName}" of file "${fileName}".`);
        }
        return data;
    }
}
module.exports = ExcelReader;