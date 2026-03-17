const express = require("express");
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES")
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS")
const Validation = require("../../class/Validation")
const { Op, CHAR } = require("sequelize");
const Reception = require("../../models/Receptions");
const Produits = require("../../models/Produits");
const Utilisateurs = require("../../models/Utilisateurs");
const Fournisseur = require("../../models/Fournisseur");
const Details_reception = require("../../models/Details_receptions");
const STATUT_RECEPTIONS = require("../../constants/STATUT_RECEPTIONS");
const Statut_reception = require("../../models/Statut_reception");
const { generateReceptionNumber } = require("../../utils/generateReceptionNumber");
const UniteMesure = require("../../models/UniteMesure");
const { v4: uuidv4 } = require("uuid");
const Mouvementstock = require("../../models/Mouvementstock ");
const Proprietaire = require("../../models/Proprietaire");

/**
 * fonction  Permet de creer un utilisateur
 * @date  17/02/2024
 * @param {express.Request} req 
 * @param {express.Response} res 
 * @author Richard Ngendakumana <richardngendakumana100@gmail.com>
 */

const createReception = async (req, res) => {
    try {
        const { ID_FOURNISSEUR, MONTANT_TOTAL_ACHAT, COMMENTAIRES, IDSTATUT_RECEPTION, ID_RECEPTION, ID_UTILISATEUR } = req.body;
        const data = { ...req.body };

        // ✅ Validation des champs requis
        const validation = new Validation(data, {
            ID_FOURNISSEUR: {
                required: "Le fournisseur est obligatoire",
            }
        });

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


        const idReceptionFinal = ID_RECEPTION && ID_RECEPTION !== "" ? ID_RECEPTION : uuidv4();
        const utilisateur = ID_UTILISATEUR ? ID_UTILISATEUR : req.userId
        const receptionExistant = await Reception.findOne({
            where: { ID_RECEPTION: idReceptionFinal }
        });

        if (receptionExistant) {
            return res.status(RESPONSE_CODES.OK).json({
                statusCode: RESPONSE_CODES.OK,
                httpStatus: RESPONSE_STATUS.OK,
                message: "Reception déjà existant",
                result: receptionExistant
            });
        }

        // ✅ Génération du code unique de réception
        const REF_RECEPTIONS = await generateReceptionNumber(req.userProprietaire);

        // ✅ Création de la réception
        const reception = await Reception.create({
            ID_RECEPTION: idReceptionFinal,
            ID_UTILISATEUR: utilisateur,
            ID_FOURNISSEUR,
            REF_RECEPTION: REF_RECEPTIONS,
            IDSTATUT_RECEPTION: IDSTATUT_RECEPTION || STATUT_RECEPTIONS.EN_BROUILLON,
            MONTANT_TOTAL_ACHAT: MONTANT_TOTAL_ACHAT || 0,
            COMMENTAIRES: COMMENTAIRES || null,
            DATE_RECEPTION: new Date(),
            ID_PROPRIETAIRE: req.userProprietaire
        });

        return res.status(RESPONSE_CODES.CREATED).json({
            statusCode: RESPONSE_CODES.CREATED,
            httpStatus: RESPONSE_STATUS.CREATED,
            message: "La réception a été créée avec succès.",
            result: reception
        });

    } catch (error) {
        console.error(error);
        return res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur, veuillez réessayer plus tard."
        });
    }
};

/**
 * Permet pour la modification d'un utilisateur
 * @param {express.Request} req 
 * @param {express.Response} res 
 * @author trenik<trenik@gmail.com>
 * @date 30/10/2025
 */



const updateReception = async (req, res) => {
    try {
        const { ID_RECEPTION } = req.params;
        const {
            REF_RECEPTION,
            ID_UTILISATEUR,
            ID_FOURNISSEUR,
            IDSTATUT_RECEPTION,
            MONTANT_TOTAL_ACHAT,
            COMMENTAIRES
        } = req.body;

        // ✅ Validation
        const data = { ...req.body };
        const validation = new Validation(
            data,
            {
                REF_RECEPTION: {
                    required: true,
                    length: [1, 50],
                },
                ID_UTILISATEUR: {
                    required: true,
                    numeric: true,
                },
                ID_FOURNISSEUR: {
                    numeric: true,
                },
                IDSTATUT_RECEPTION: {
                    required: true,
                    numeric: true,
                },
                MONTANT_TOTAL_ACHAT: {
                    numeric: true,
                },
                COMMENTAIRES: {
                    length: [0, 255],
                },
            },
            {
                REF_RECEPTION: {
                    required: "La référence de réception est obligatoire",
                    length: "La référence ne doit pas dépasser 50 caractères",
                },
                ID_UTILISATEUR: {
                    required: "L'utilisateur est obligatoire",
                    numeric: "L'ID utilisateur doit être un nombre",
                },
                ID_FOURNISSEUR: {
                    numeric: "L'ID fournisseur doit être un nombre valide",
                },
                IDSTATUT_RECEPTION: {
                    required: "Le statut de la réception est obligatoire",
                    numeric: "L'ID statut doit être un nombre",
                },
                MONTANT_TOTAL_ACHAT: {
                    numeric: "Le montant total doit être numérique",
                },
                COMMENTAIRES: {
                    length: "Les commentaires ne doivent pas dépasser 255 caractères",
                },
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
                result: errors,
            });
        }

        // ✅ Vérifie si la réception existe
        const existing = await Reception.findOne({
            where: { ID_RECEPTION },
        });

        if (!existing) {
            return res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Réception non trouvée",
            });
        }

        // ✅ Mise à jour
        const updated = await Reception.update(
            {
                REF_RECEPTION,
                ID_UTILISATEUR,
                ID_FOURNISSEUR,
                IDSTATUT_RECEPTION,
                MONTANT_TOTAL_ACHAT,
                COMMENTAIRES,
            },
            {
                where: { ID_RECEPTION },
            }
        );

        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "La réception a été modifiée avec succès",
            result: updated,
        });
    } catch (error) {
        console.error("Erreur updateReception:", error);
        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur, réessayer plus tard",
        });
    }
};

/**
 * Permet pour la suppressiuon d'un utilisateur
 * @param {express.Request} req 
 * @param {express.Response} res 
 * @author leonard <habiyakareleonard2019@gmail.com>
 * @date 17/02/2024
 */


const findAllReception = async (req, res) => {
    try {
        const {
            rows = 10,
            first = 0,
            sortField,
            sortOrder,
            search,
            etatstatut, idUser
        } = req.query;

        // ✅ Tri par défaut
        const defaultSortField = "DATE_RECEPTION";
        const defaultSortDirection = "DESC";

        // ✅ Correspondance des colonnes triables
        const sortColumns = {
            reception: {
                as: "reception",
                fields: {
                    ID_RECEPTION: 'ID_RECEPTION',
                    REF_RECEPTION: 'REF_RECEPTION',
                    MONTANT_TOTAL_ACHAT: 'MONTANT_TOTAL_ACHAT',
                    IDSTATUT_RECEPTION: 'IDSTATUT_RECEPTION',
                    DATE_RECEPTION: 'reception.DATE_RECEPTION'
                }
            },
            utilisateur: {
                as: "utilisateur",
                fields: {
                    NOM: 'NOM',
                    PRENOM: 'PRENOM'
                }
            },
            fournisseur: {
                as: "fournisseur",
                fields: {
                    NOM_COMPLET: 'NOM_COMPLET'
                }
            },
            statutreception: {
                as: "statutreception",
                fields: {
                    DESCRIPTION: 'DESCRIPTION'
                }
            }
        };

        let orderColumn, orderDirection, sortModel;

        // ✅ Gestion du tri dynamique
        if (sortField) {
            for (let key in sortColumns) {
                if (sortColumns[key].fields.hasOwnProperty(sortField)) {
                    sortModel = { model: key, as: sortColumns[key].as };
                    orderColumn = sortColumns[key].fields[sortField];
                    break;
                }
            }
        }

        // ✅ Tri par défaut si aucun champ spécifique n’est précisé
        if (!orderColumn || !sortModel) {
            orderColumn = sortColumns.reception.fields.DATE_RECEPTION;
            sortModel = { model: 'reception', as: sortColumns.reception.as };
        }

        // ✅ Direction du tri
        orderDirection = sortOrder == 1 ? 'ASC' :
            sortOrder == -1 ? 'DESC' :
                defaultSortDirection;

        // ✅ Recherche globale
        const globalSearchColumns = [
            'REF_RECEPTION',
            'MONTANT_TOTAL_ACHAT',
            'DATE_RECEPTION',
            '$fournisseur.NOM_COMPLET$',
            '$utilisateur.NOM$'
        ];

        let whereConditions = {};


        if (search && search.trim() !== "") {
            whereConditions[Op.or] = globalSearchColumns.map(column => ({
                [column]: { [Op.substring]: search }
            }));
        }

        if (etatstatut) {
            whereConditions.IDSTATUT_RECEPTION = etatstatut;
        }
        if (idUser) {
            whereConditions = { ID_PROPRIETAIRE: idUser };
        }

        // ✅ Requête principale Sequelize
        const result = await Reception.findAndCountAll({
            limit: parseInt(rows),
            offset: parseInt(first),
            order: [[sortModel, orderColumn, orderDirection]],
            where: whereConditions,
            include: [
                {
                    model: Statut_reception,
                    as: 'statutreception',
                    required: false
                },
                {
                    model: Utilisateurs,
                    as: 'utilisateur',
                    required: false
                },
                {
                    model: Fournisseur,
                    as: 'fournisseur',
                    required: false
                },
                {
                    model: Proprietaire,
                    as: 'proprietaire',
                    required: false,
                    attributes: ['ID_PROPRIETAIRE', 'NOM_PRENOM_RESAUSOCIAUX']
                }
            ]
        });

        // ✅ Réponse API
        return res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Liste des réceptions trouvée avec succès",
            result: {
                data: result.rows,
                totalRecords: result.count
            }
        });

    } catch (error) {
        console.error(error);
        return res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur, réessayez plus tard"
        });
    }
};


/**
 * Supprimer un ou plusieurs détails de réception et mettre à jour le montant total
 * @author 
 * @date 30/10/2025
 */
const deleteItems = async (req, res) => {
    try {
        const { ids } = req.body;
        const itemsIds = JSON.parse(ids);

        // 🔹 Récupération de tous les détails à supprimer
        const detailsToDelete = await Details_reception.findAll({
            where: {
                ID_DETAIL_RECEPTION: {
                    [Op.in]: itemsIds,
                },
            },
        });

        if (!detailsToDelete || detailsToDelete.length === 0) {
            return res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Aucun élément trouvé à supprimer.",
            });
        }

        // 🔹 Calcul du montant total à soustraire
        let montantASoustraire = 0;
        for (const detail of detailsToDelete) {
            const prixTotal =
                parseFloat(detail.QUANTITE) * parseFloat(detail.PRIX_UNIT_ACHAT);
            montantASoustraire += prixTotal;
        }

        // 🔹 Trouver la réception associée (tous les détails ont le même ID_RECEPTION)
        const receptionId = detailsToDelete[0].ID_RECEPTION;
        const reception = await Reception.findOne({
            where: { ID_RECEPTION: receptionId },
        });

        if (!reception) {
            return res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Réception associée introuvable.",
            });
        }

        // 🔹 Nouveau montant total
        const montantActuel = parseFloat(reception.MONTANT_TOTAL_ACHAT || 0);
        const montantMisAJour = Math.max(montantActuel - montantASoustraire, 0);

        // 🔹 Mise à jour du montant total de la réception
        await Reception.update(
            { MONTANT_TOTAL_ACHAT: montantMisAJour },
            { where: { ID_RECEPTION: receptionId } }
        );

        // 🔹 Suppression des détails
        await Details_reception.destroy({
            where: {
                ID_DETAIL_RECEPTION: {
                    [Op.in]: itemsIds,
                },
            },
        });

        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Les éléments ont été supprimés avec succès.",
        });
    } catch (error) {
        console.error(error);
        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur, réessayez plus tard.",
        });
    }
};

/**
 * Permet pour recuperer un utilisateur selon l'id
 * @param {express.Request} req 
 * @param {express.Response} res 
 * @author Richard Ngendakumana <richardngendakuman@gmail.com>
 * @date 11/03/2025
 */



const findAllDetailsreception = async (req, res) => {
    try {
        const { rows = 10, first = 0, sortField, sortOrder, search, reference, idUser } = req.query;

        const defaultSortField = "DATE_INSERTION";
        const defaultSortDirection = "DESC";

        const sortColumns = {
            detailsreception: {
                as: "detailsreception",
                fields: {
                    ID_DETAIL_RECEPTION: "ID_DETAIL_RECEPTION",
                    QUANTITE: "QUANTITE",
                    PRIX_UNIT_ACHAT: "PRIX_UNIT_ACHAT",
                    DATE_INSERTION: "detailsreception.DATE_INSERTION",
                },
            },
            reception: {
                as: "reception",
                fields: {
                    ID_RECEPTION: "ID_RECEPTION",
                    REF_RECEPTION: "REF_RECEPTION",
                },
            },
            produits: {
                as: "produit",
                fields: {
                    ID_PRODUIT: "ID_PRODUIT",
                    NOM: "NOM",
                },
            },
        };

        // Tri dynamique
        let orderColumn, orderDirection, sortModel;
        if (sortField) {
            for (let key in sortColumns) {
                if (sortColumns[key].fields.hasOwnProperty(sortField)) {
                    sortModel = { model: key, as: sortColumns[key].as };
                    orderColumn = sortColumns[key].fields[sortField];
                    break;
                }
            }
        }
        if (!orderColumn || !sortModel) {
            orderColumn = sortColumns.detailsreception.fields.DATE_INSERTION;
            sortModel = { model: "detailsreception", as: sortColumns.detailsreception.as };
        }

        orderDirection = sortOrder == 1 ? "ASC" : sortOrder == -1 ? "DESC" : defaultSortDirection;

        // Recherche
        const globalSearchColumns = [
            "PRIX_UNIT_ACHAT",
            "QUANTITE",
            "$reception.REF_RECEPTION$",
            "$produit.NOM$",
        ];

        let globalSearchWhereLike = {};
        let referenceinfo = {};
        let proprietaireFilter = {};

        if (idUser) {
            proprietaireFilter = { ID_PROPRIETAIRE: idUser };
        }

        if (reference) referenceinfo = { ID_RECEPTION: reference };

        if (search && search.trim() !== "") {
            const searchWildCard = globalSearchColumns.map((col) => ({
                [col]: { [Op.substring]: search },
            }));
            globalSearchWhereLike = { [Op.or]: searchWildCard };
        }

        // Exécution de la requête Sequelize
        const result = await Details_reception.findAndCountAll({
            limit: parseInt(rows),
            offset: parseInt(first),
            order: [[sortModel, orderColumn, orderDirection]],
            where: {
                ...globalSearchWhereLike,
                ...referenceinfo,
                ...proprietaireFilter
            },
            include: [
                {
                    model: Reception,
                    as: "reception",
                    required: false,
                    include: {
                        model: Statut_reception,
                        as: "statutreception",
                        required: false
                    }
                },
                {
                    model: Produits,
                    as: "produit",
                    required: false,
                    include: [
                        { model: UniteMesure, as: "uniteMesure", required: false }
                    ],
                },
                {
                    model: Proprietaire,
                    as: 'proprietaire',
                    required: false,
                }
            ],
        });

        // Réponse API
        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Liste des détails de réception récupérée avec succès",
            result: {
                data: result.rows,
                totalRecords: result.count,
            },
        });
    } catch (error) {
        console.error(error);
        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur, réessayez plus tard.",
        });
    }
};
const FindListedetailTreception = async (req, res) => {
    try {
        const { ID_RECEPTION } = req.params;

        const detailsReception = await Details_reception.findAll({
            where: { ID_RECEPTION },
            include: [
                {
                    model: Reception,
                    as: "reception",
                    required: false,
                },
                {
                    model: Produits,
                    as: "produit",
                    required: false,
                    include: [
                        { model: UniteMesure, as: "uniteMesure", required: false }
                    ],
                },
            ],
            order: [["DATE_INSERTION", "DESC"]],
        });

        if (detailsReception && detailsReception.length > 0) {
            res.status(RESPONSE_CODES.OK).json({
                statusCode: RESPONSE_CODES.OK,
                httpStatus: RESPONSE_STATUS.OK,
                message: "La liste des détails de la réception a été trouvée avec succès.",
                result: detailsReception,
            });
        } else {
            res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Aucun détail trouvé pour cette réception.",
            });
        }
    } catch (error) {
        console.error(error);
        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur, veuillez réessayer plus tard.",
        });
    }
};
// ✅ Edition des détails de la réception (modèle: Reception_model)
const EditListeDetailsReception = async (req, res) => {
    try {
        const { ID_DETAIL_RECEPTION } = req.params;
        const { dataliste } = req.body;

        // Validation
        const data = { ...req.body };
        const validation = new Validation(data);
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

        const listEditReception = JSON.parse(dataliste);

        const editListeReception = await Details_reception.update({
            ID_PRODUIT: listEditReception.ID_PRODUIT,
            QUANTITE: listEditReception.QUANTITE,
            PRIX_UNIT_ACHAT: listEditReception.PRIX_UNIT_ACHAT,
            PRIX_VENTE_UNITAIRE: listEditReception.PRIX_VENTE_UNITAIRE,
        }, {
            where: {
                ID_DETAIL_RECEPTION
            }
        });
        const detailsReception = await Details_reception.findOne({
            where: {
                ID_DETAIL_RECEPTION
            }
        });

        if (!detailsReception) {
            return res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Détail de réception introuvable"
            });
        }

        const allDetailsReception = await Details_reception.findAll({
            where: {
                ID_RECEPTION: detailsReception.toJSON().ID_RECEPTION
            }
        });

        let MontantTotal = 0;
        allDetailsReception.forEach(detail => {
            const PrixTotal = parseFloat(detail.QUANTITE || 0) * parseFloat(detail.PRIX_UNIT_ACHAT || 0);
            MontantTotal += PrixTotal;
        });

        await Reception.update({
            MONTANT_TOTAL_ACHAT: MontantTotal
        }, {
            where: {
                ID_RECEPTION: detailsReception.toJSON().ID_RECEPTION
            }
        });

        res.status(RESPONSE_CODES.CREATED).json({
            statusCode: RESPONSE_CODES.CREATED,
            httpStatus: RESPONSE_STATUS.CREATED,
            message: "Le détail de réception a été modifié avec succès",
            result: editListeReception
        });

    } catch (error) {
        console.error("Erreur lors de la modification du détail de réception :", error);
        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur, réessayez plus tard",
        });
    }
};


/**
 * Envoie les produits réceptionnés dans le tableau des mouvements de stock
 * TYPE_MOUV: 0 = Entrée
 * @date 31/10/2025
 */
const EnvoyerReceptionsStockMp = async (req, res) => {
    try {
        const { ID_RECEPTION } = req.params;

        // 🔍 1. Récupération de tous les détails de réception
        const detailsReception = await Details_reception.findAll({
            where: { ID_RECEPTION },
            include: [
                { model: Produits, as: 'produit', required: true },
                { model: Reception, as: 'reception', required: true }
            ]
        });

        if (!detailsReception || detailsReception.length === 0) {
            return res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Aucun détail de réception trouvé pour cette réception."
            });
        }

        // 🔄 2. Traitement pour chaque produit
        for (const detail of detailsReception) {
            const quantiteRecue = parseFloat(detail.QUANTITE || 0);
            const prixUnitaireAchat = parseFloat(detail.PRIX_UNIT_ACHAT || 0);
            const idProduit = detail.ID_PRODUIT;

            if (quantiteRecue > 0) {
                // 🏪 A. Mise à jour du stock du produit
                const produit = await Produits.findOne({ where: { ID_PRODUITS: idProduit } });
                if (produit) {
                    const stockActuel = parseFloat(produit.STOCK_DISPONIBLE || 0);
                    const prixAchat = parseFloat(produit.PRIX_ACHAT || 0);
                    const nouveauStock = stockActuel + quantiteRecue;
                    const nouveauPrixMoyen = parseFloat(((stockActuel * prixAchat) + (quantiteRecue * prixUnitaireAchat)) / nouveauStock).toFixed(2);
                    //  return console.log(nouveauPrixMoyen);
                    await Produits.update(
                        {
                            STOCK_DISPONIBLE: nouveauStock,
                            PRIX_ACHAT: parseFloat(nouveauPrixMoyen),
                            PRIX_VENTE: parseFloat(detail.PRIX_VENTE_UNITAIRE)
                        },
                        { where: { ID_PRODUITS: idProduit } }
                    );
                }

                //  B. Création du mouvement de stock (type 0 = entrée)
                await Mouvementstock.create({
                    TYPE_MOUV: 0, // entrée
                    ID_PRODUITS: idProduit,
                    QUANTITE: quantiteRecue,
                    PRIX_UNIT_ACHAT: detail.PRIX_UNIT_ACHAT,
                    PRIX_UNIT_ACHAT: detail.PRIX_UNIT_ACHAT,
                    ID_PROPRIETAIRE: req.userProprietaire,
                    DATE_INSERTION: new Date()
                });
            }
        }

        // 🔢 3. Calcul du total des quantités réceptionnées
        const totalQuantiteReception = detailsReception.reduce(
            (sum, d) => sum + parseFloat(d.QUANTITE || 0), 0
        );

        // ✅ 4. Mise à jour du statut de la réception (VALIDÉE)
        await Reception.update(
            {
                IDSTATUT_RECEPTION: STATUT_RECEPTIONS.RECEPTION_COMPLETE // ou le code pour "Validée"
            },
            { where: { ID_RECEPTION } }
        );

        // ✅ Réponse finale
        res.status(RESPONSE_CODES.CREATED).json({
            statusCode: RESPONSE_CODES.CREATED,
            httpStatus: RESPONSE_STATUS.CREATED,
            message: "Réception validée avec succès : stock mis à jour, mouvements enregistrés et statut modifié."
        });

    } catch (error) {
        console.error("Erreur lors de la validation de la réception :", error);
        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur. Veuillez réessayer plus tard."
        });
    }
};
/**
 * Annulation d'une réception sans toucher aux commandes
 */
const AnnulationReception = async (req, res) => {
    try {
        const { ID_RECEPTION } = req.params;

        // 🔍 Vérifier si la réception existe
        const reception = await Reception.findOne({ where: { ID_RECEPTION } });
        if (!reception) {
            return res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Réception introuvable."
            });
        }

        // 🔄 Annuler la réception
        await Reception.update(
            { IDSTATUT_RECEPTION: STATUT_RECEPTIONS.ANNULE },
            { where: { ID_RECEPTION } }
        );

        // 🗑️ Supprimer les mouvements de stock liés à cette réception
        const detailsReception = await Details_reception.findAll({ where: { ID_RECEPTION } });
        for (const detail of detailsReception) {
            await Mouvementstock.destroy({
                where: { ID_PRODUITS: detail.ID_PRODUIT, TYPE_MOUV: 0 } // type 0 = entrée
            });
        }

        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Annulation de la réception effectuée avec succès."
        });

    } catch (error) {
        console.error("Erreur lors de l'annulation de la réception :", error);
        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur, veuillez réessayer plus tard."
        });
    }
};


/**
 * Permet de recuperer une reception selon son ID
 * @param {express.Request} req 
 * @param {express.Response} res 
 * @author leonard <habiyakareleonard2019@gmail.com>
 * @date 01/02/2025
 */
const FindlReceptionById = async (req, res) => {
    try {
        const { ID_RECEPTION } = req.params
        const OneReceptionId = await Reception.findOne({
            where: {
                ID_RECEPTION
            },
            include: [
                {
                    model: Statut_reception,
                    as: 'statutreception',
                    required: false
                },
                {
                    model: Utilisateurs,
                    as: 'utilisateur',
                    required: false
                },
                {
                    model: Fournisseur,
                    as: 'fournisseur',
                    required: false
                }
            ]

        })
        if (OneReceptionId) {
            res.status(RESPONSE_CODES.OK).json({
                statusCode: RESPONSE_CODES.OK,
                httpStatus: RESPONSE_STATUS.OK,
                message: "La reception  trouvé",
                result: OneReceptionId
            })
        } else {
            res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "La requisition non trouve",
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
/**
 * Permet d'ajouter un produit dans le détail d'une réception
 * @param {express.Request} req 
 * @param {express.Response} res 
 * @author Albert <albertnshimirimana241@gmail.com>
 * @date 31/10/2025
 */


const AddproduitInReceptionDetail = async (req, res) => {
    try {
        const { ID_RECEPTION, QUANTITE, PRIX_UNIT_ACHAT, PRIX_VENTE_UNITAIRE, ID_PRODUIT, ID_DETAIL_RECEPTION, ID_PROPRIETAIRE } = req.body;

        const data = { ...req.body };

        const validation = new Validation(data,
            {
                QUANTITE: {
                    required: true,
                    decimal: true
                },
                PRIX_UNIT_ACHAT: {
                    required: true,
                    decimal: true
                },
                ID_RECEPTION: {
                    required: true
                },
                ID_PRODUIT: {
                    required: true
                }
            },
            {
                QUANTITE: {
                    required: "Ce champ est obligatoire",
                    decimal: "La quantité doit être un nombre"
                },

                PRIX_UNIT_ACHAT: {
                    required: "Ce champ est obligatoire",
                    decimal: "Le prix unitaire d'achat doit être un nombre"
                },

                ID_RECEPTION: {
                    required: "Ce champ est obligatoire",
                },
                ID_PRODUIT: {
                    required: "Le produit est obligatoire"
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
        const idPidProprietaireFinal = ID_PROPRIETAIRE ? ID_PROPRIETAIRE : req.userProprietaire;
        // Trouver la réception par son ID
        const reception = await Reception.findOne({
            where: {
                ID_RECEPTION: ID_RECEPTION
            }
        });

        if (!reception) {
            return res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Réception non trouvée",
            });
        }

        // Vérifier si le produit existe
        const produit = await Produits.findOne({
            where: {
                ID_PRODUITS: ID_PRODUIT
            }
        });



        if (!produit) {
            return res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Produit non trouvé",
            });
        }

        const quantiteRecue = parseFloat(QUANTITE);
        const prixAchat = parseFloat(PRIX_UNIT_ACHAT);
        const prixVente = PRIX_VENTE_UNITAIRE ? parseFloat(PRIX_VENTE_UNITAIRE) : null;

        // Vérifier si le produit est déjà dans le détail de réception
        const detailReceptionExistant = await Details_reception.findOne({
            where: {
                [Op.and]: [
                    { ID_PRODUIT: ID_PRODUIT },
                    { ID_RECEPTION: ID_RECEPTION }
                ]
            }
        });
        const idReceptionDetailFinal = ID_DETAIL_RECEPTION && ID_DETAIL_RECEPTION !== "" ? ID_DETAIL_RECEPTION : uuidv4();

        if (detailReceptionExistant === null) {
            // Créer un nouveau détail de réception
            await Details_reception.create({
                ID_DETAIL_RECEPTION: idReceptionDetailFinal,
                ID_RECEPTION: ID_RECEPTION,
                ID_PRODUIT: ID_PRODUIT,
                QUANTITE: quantiteRecue,
                PRIX_UNIT_ACHAT: prixAchat,
                PRIX_VENTE_UNITAIRE: prixVente,
                DATE_INSERTION: new Date(),
                ID_PROPRIETAIRE: idPidProprietaireFinal
            });
        } else {
            // Mettre à jour la quantité existante
            const nouvelleQuantite = quantiteRecue;

            await Details_reception.update({
                QUANTITE: nouvelleQuantite,
                PRIX_UNIT_ACHAT: prixAchat,
                PRIX_VENTE_UNITAIRE: prixVente
            }, {
                where: {
                    [Op.and]: [
                        { ID_PRODUIT: ID_PRODUIT },
                        { ID_RECEPTION: ID_RECEPTION }
                    ]
                }
            });
        }

        // Calculer le montant total de la réception
        const detailsReception = await Details_reception.findAll({
            where: {
                ID_RECEPTION: ID_RECEPTION
            }
        });

        let montantTotalAchat = 0.00;

        // Parcourir tous les détails et accumuler les montants
        detailsReception.forEach(detail => {
            const prixTotal = parseFloat(detail.QUANTITE) * parseFloat(detail.PRIX_UNIT_ACHAT);
            montantTotalAchat += prixTotal;
        });

        // Mettre à jour le montant total de la réception
        await Reception.update({
            MONTANT_TOTAL_ACHAT: montantTotalAchat
        }, {
            where: {
                ID_RECEPTION: ID_RECEPTION
            }
        });



        return res.status(RESPONSE_CODES.CREATED).json({
            statusCode: RESPONSE_CODES.CREATED,
            httpStatus: RESPONSE_STATUS.CREATED,
            message: "Le produit a été ajouté à la réception avec succès et le stock a été mis à jour",
        });

    } catch (error) {
        console.log(error);

        // Gestion des erreurs de contrainte
        if (error.name === 'SequelizeForeignKeyConstraintError') {
            return res.status(RESPONSE_CODES.UNPROCESSABLE_ENTITY).json({
                statusCode: RESPONSE_CODES.UNPROCESSABLE_ENTITY,
                httpStatus: RESPONSE_STATUS.UNPROCESSABLE_ENTITY,
                message: "Erreur de référence (produit ou réception inexistant)",
            });
        }

        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur, réessayer plus tard",
        });
    }
};


module.exports = {
    AnnulationReception,
    EnvoyerReceptionsStockMp,
    EditListeDetailsReception,
    FindListedetailTreception,
    findAllDetailsreception,
    createReception,
    findAllReception,
    deleteItems,
    FindlReceptionById,
    updateReception,
    AddproduitInReceptionDetail

}