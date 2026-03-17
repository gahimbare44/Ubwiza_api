const express = require("express")
const { Op } = require("sequelize")
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES");
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS");
const Validation = require("../../class/Validation");
const Statut_payment = require("../../models/Statut_payment");


/**
* Modifier un statut de paiement via son id
* @author leohab <habiyakareleonard2019@gmail.com>
* @date 12/03/2025
* @param {express.Request} req
* @param {express.Response} res
*/
const updatestatutPaiement = async (req, res) => {

    try {
        const { ID_STATUT_PAIEMENT } = req.params;
        const { DESCRIPTION } = req.body
        const data = { ...req.body };
        const validation = new Validation(data, {
            DESCRIPTION: {
                required: true,
                length: [1, 50],
                alpha: true
            }

        }, {
            DESCRIPTION: {
                required: "Ce champ est obligatoire",
                length: "La description ne doit pas depasser max(50 caracteres)",
                alpha: "La description est invalide"
            }
        })
        await validation.run()
        const isValid = await validation.isValidate()
        if (!isValid) {
            const errors = await validation.getErrors()
            return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
                statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
                httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
                message: "Probleme de validation des donnees",
                result: errors
            })
        }

        const statPaiem = await Statut_payment.update({
            DESCRIPTION
        }, {
            where: { ID_STATUT_PAIEMENT: ID_STATUT_PAIEMENT }
        })


        res.status(RESPONSE_CODES.CREATED).json({
            statusCode: RESPONSE_CODES.CREATED,
            httpStatus: RESPONSE_STATUS.CREATED,
            message: "Les statut de paiement a modifie avec succes",
            result: statPaiem
        });

    } catch (error) {
        console.log(error);
        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur, réessayer plus tard",
        });
    }

};




/**
* Permet d'afficher les statut de paiement via son id
* @author leohab <habiyakareleonard2019@gmail.com>
* @date 12/03/2025
* @param {express.Request} req
* @param {express.Response} res
*/
const findAll = async (req, res) => {
    try {
        const { rows = 10, first = 0, sortField, sortOrder, search } = req.query

        const defaultSortField = "ID_STATUT_PAIEMENT"
        const defaultSortDirection = "ASC"
        const sortColumns = {
            statut_paiement: {
                as: "statut_paiement",
                fields: {
                    ID_STATUT_PAIEMENT: "ID_STATUT_PAIEMENT",
                    DESCRIPTION: 'DESCRIPTION',
                }
            },

        }

        var orderColumn, orderDirection

        // sorting
        var sortModel
        if (sortField) {
            for (let key in sortColumns) {
                if (sortColumns[key].fields.hasOwnProperty(sortField)) {
                    sortModel = {
                        model: key,
                        as: sortColumns[key].as
                    }
                    orderColumn = sortColumns[key].fields[sortField]
                    break
                }
            }
        }
        if (!orderColumn || !sortModel) {
            orderColumn = sortColumns.statut_paiement.fields.ID_STATUT_PAIEMENT
            sortModel = {
                model: 'statut_paiement',
                as: sortColumns.statut_paiement.as
            }
        }

        // ordering
        if (sortOrder == 1) {
            orderDirection = 'ASC'
        } else if (sortOrder == -1) {
            orderDirection = 'DESC'
        } else {
            orderDirection = defaultSortDirection
        }

        // searching
        const globalSearchColumns = [
            "ID_STATUT_PAIEMENT",
            'DESCRIPTION',
        ]
        var globalSearchWhereLike = {}
        if (search && search.trim() != "") {
            const searchWildCard = {}
            globalSearchColumns.forEach(column => {
                searchWildCard[column] = {
                    [Op.substring]: search
                }
            })
            globalSearchWhereLike = {
                [Op.or]: searchWildCard
            }
        }
        const result = await Statut_payment.findAndCountAll({
            offset: parseInt(first),
            order: [
                [
                   // sortModel, 
                    orderColumn, orderDirection]
            ],
            where: {
                ...globalSearchWhereLike,
            },
        })
        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Liste des statut de paiement",
            result: {
                data: result.rows,
                totalRecords: result.count
            }
        })
    } catch (error) {
        console.log(error)
        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur, réessayer plus tard",
        })
    }
}


/**
 * Permet pour recuperer  les statut de paiement via son id
* @author leohab <habiyakareleonard2019@gmail.com>
* @date 12/03/2025
* @param {express.Request} req
* @param {express.Response} res
*/
const findonestatut_paiement = async (req, res) => {
    try {
        const { ID_STATUT_PAIEMENT } = req.params
        const statutpaiement = await Statut_payment.findOne({
            where: {
                ID_STATUT_PAIEMENT
            },
        })
        if (statutpaiement) {
            res.status(RESPONSE_CODES.OK).json({
                statusCode: RESPONSE_CODES.OK,
                httpStatus: RESPONSE_STATUS.OK,
                message: "Statut de paiemnt trouvee",
                result: statutpaiement
            })
        } else {
            res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Statut de paiement non trouvé",
            })
        }
    } catch (error) {
        console.log(error)
        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur, réessayer plus tard",
        })
    }
}

module.exports = {
    findAll,
    findonestatut_paiement,
    updatestatutPaiement,

}