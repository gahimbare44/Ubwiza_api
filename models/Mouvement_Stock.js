// const { Sequelize, DataTypes } = require('sequelize');
// const sequelize = require('../utils/sequerize');
// const Produits = require('./Produits');

// /**
//  * Modèle Sequelize pour la table "mouvements_stock"
//  * TYPE_MOUV: 0=Entrée, 1=Ajustement, 2=Vente, 3=Libération
//  * @date 31/10/2025
//  */

// const Mouvements_stock = sequelize.define('mouvementstock', {
//     ID_MOUV: {
//         type: DataTypes.INTEGER,
//         primaryKey: true,
//         autoIncrement: true,
//         allowNull: false
//     },
//     TYPE_MOUV: {
//         type: DataTypes.TINYINT,
//         allowNull: false,
//         defaultValue: 0
//     },
//     ID_PRODUITS: {
//         type: DataTypes.INTEGER,
//         allowNull: false
//     },
//     QUANTITE: {
//         type: DataTypes.DECIMAL(20, 0),
//         allowNull: false
//     },
//     PRIX_VENTE_UNITAIRE: {
//         type: DataTypes.DECIMAL(20, 2),
//         allowNull: true,
//         defaultValue: null
//     },
//     PRIX_UNIT_ACHAT: {
//         type: DataTypes.DECIMAL(20, 2),
//         allowNull: true,
//         defaultValue: null
//     },
//     DATE_INSERTION: {
//         type: DataTypes.DATE,
//         allowNull: false,
//         defaultValue: DataTypes.NOW
//     }
// }, {
//     freezeTableName: true,
//     tableName: 'mouvementstock',
//     timestamps: false
// });

// // Relation avec Produits
// Mouvements_stock.belongsTo(Produits, { foreignKey: 'ID_PRODUITS', as: 'produit' });

// module.exports = Mouvements_stock;
