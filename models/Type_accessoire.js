const { DataTypes } = require('sequelize');
const sequelize = require('../utils/sequerize');
//const Accessoires = require('./Accessoires');

/**
* fonction model pour la creation de la table  Type_accessoires
* @author Jean Berchmans <icoyjeanber@gmail.com>
* @date 05/02/2024
* @returns 
*/


const Type_accessoire = sequelize.define("type_accessoires", {
    ID_TYPE_ACCESSOIRE: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      
    NOM: {
      
  
        type: DataTypes.STRING(30),
        allowNull: false,
        
    }
    ,
    DATE_INSERTION:{
        type: DataTypes.DATE,
        allowNull:true,
        defaultValue: DataTypes.NOW
    },
    
}, {
    freezeTableName: true,
    tableName: 'type_accessoires',
    timestamps: false
});
// Type_accessoires.belongsTo(Accessoires, { foreignKey: "ID_ACCESSOIRE", as: "accessoires" });
module.exports = Type_accessoire;
