const express = require("express");
const { Op } = require("sequelize");
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES");
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS");
const Validation = require("../../class/Validation");
const Statut_vente_service = require("../../models/Statut_vente_service");

/**
 * Modifier un statut vente service via son id
 * @author leohab <habiyakareleonard2019@gmail.com>
 * @date 12/03/2025
 * @param {express.Request} req
 * @param {express.Response} res
 */
const updatestatutventeService = async (req, res) => {
    try {
        const { ID_STATUT_VENTE_SERV } = req.params;
        const { DESCRIPTION } = req.body;
        const data = { ...req.body };

        const validation = new Validation(
            data,
            {
                DESCRIPTION: {
                    required: true,
                    length: [1, 50]
                }
            },
            {
                DESCRIPTION: {
                    required: "Ce champ est obligatoire",
                    length: "La description ne doit pas dépasser 50 caractères"
                }
            }
        );

        await validation.run();
        const isValid = await validation.isValidate();
        if (!isValid) {
            const errors = await validation.getErrors();
            return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
                statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
                httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
                message: "Problème de validation des données",
                result: errors
            });
        }

        const [updatedRows] = await Statut_vente_service.update(
            { DESCRIPTION },
            { where: { ID_STATUT_VENTE_SERV } }
        );

        if (updatedRows === 0) {
            return res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Aucun statut vente service trouvé avec cet ID"
            });
        }

        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Statut vente service modifié avec succès",
            result: { ID_STATUT_VENTE_SERV, DESCRIPTION }
        });

    } catch (error) {
        console.error(error);
        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur, réessayez plus tard"
        });
    }
};

/**
 * Permet d'afficher les statuts de vente service avec pagination, tri et recherche
 * @author leohab <habiyakareleonard2019@gmail.com>
 * @date 12/03/2025
 * @param {express.Request} req
 * @param {express.Response} res
 */
const findAll = async (req, res) => {
    try {
        const { rows = 10, first = 0, sortField, sortOrder, search } = req.query;

        const sortColumns = {
            ID_STATUT_VENTE_SERV: "ID_STATUT_VENTE_SERV",
            DESCRIPTION: "DESCRIPTION"
        };

        let orderColumn = sortColumns[sortField] || "ID_STATUT_VENTE_SERV";
        let orderDirection = sortOrder == 1 ? "ASC" : "DESC";

        // Filtrage avec recherche
        let searchFilter = {};
        if (search && search.trim() !== "") {
            searchFilter = {
                [Op.or]: {
                    ID_STATUT_VENTE_SERV: { [Op.like]: `%${search}%` },
                    DESCRIPTION: { [Op.like]: `%${search}%` }
                }
            };
        }

        // Récupération des données avec pagination et tri
        const { count, rows: statutVentes } = await Statut_vente_service.findAndCountAll({
            where: searchFilter,
            limit: parseInt(rows),
            offset: parseInt(first),
            order: [[orderColumn, orderDirection]]
        });

        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Liste des statuts de vente service récupérée avec succès",
            result: { total: count, data: statutVentes }
        });

    } catch (error) {
        console.error(error);
        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur, réessayez plus tard"
        });
    }
};

module.exports = {
    updatestatutventeService,
    findAll
};

//         const result = await Statut_vente_service.findAndCountAll({
//             offset: parseInt(first),
//             order: [
//                 [sortModel, orderColumn, orderDirection]
//             ],
//             where: {
//                 ...globalSearchWhereLike,
//             },
//         })
//         res.status(RESPONSE_CODES.OK).json({
//             statusCode: RESPONSE_CODES.OK,
//             httpStatus: RESPONSE_STATUS.OK,
//             message: "Liste des statut ventes service",
//             result: {
//                 data: result.rows,
//                 totalRecords: result.count
//             }
//         })
//     } catch (error) {
//         console.log(error)
//         res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
//             statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
//             httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
//             message: "Erreur interne du serveur, réessayer plus tard",
//         })
//     }
// }


/**
 * Permet pour recuperer  les statut vente via son id
* @author leohab <habiyakareleonard2019@gmail.com>
* @date 12/03/2025
* @param {express.Request} req
* @param {express.Response} res
*/
// const findStatutVenteservice = async (req, res) => {
//     try {
//         const { ID_STATUT_VENTE_SERV } = req.params
//         const statutVenteservice = await Statut_vente_service.findOne({
//             where: {
//                 ID_STATUT_VENTE_SERV
//             },
//         })
//         if (statutVenteservice) {
//             res.status(RESPONSE_CODES.OK).json({
//                 statusCode: RESPONSE_CODES.OK,
//                 httpStatus: RESPONSE_STATUS.OK,
//                 message: "Statut vente service trouvee",
//                 result: statutVenteservice
//             })
//         } else {
//             res.status(RESPONSE_CODES.NOT_FOUND).json({
//                 statusCode: RESPONSE_CODES.NOT_FOUND,
//                 httpStatus: RESPONSE_STATUS.NOT_FOUND,
//                 message: "Statut vente service non trouvé",
//             })
//         }
//     } catch (error) {
//         console.log(error)
//         res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
//             statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
//             httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
//             message: "Erreur interne du serveur, réessayer plus tard",
//         })
//     }
// }

module.exports = {
    findAll,
    //findStatutVenteservice,
    //updatestatutventeService,

}