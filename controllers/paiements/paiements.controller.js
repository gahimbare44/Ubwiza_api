const express = require("express")
const RESPONSE_CODES = require("../../constants/RESPONSE_CODES")
const RESPONSE_STATUS = require("../../constants/RESPONSE_STATUS")
const Validation = require("../../class/Validation")
const { Op } = require("sequelize")
const Details_paiements = require("../../models/Details_paiements")
const Paiement = require("../../models/Paiement")
const Client = require("../../models/Gerer/Client_model")
const Ventes = require("../../models/Ventes")
const Utilisateurs = require("../../models/Utilisateurs")
const Statut_ventes = require("../../models/StatutVentes")
const Statut_payment = require("../../models/Statut_payment")
const STATUT_VENTE = require("../../constants/STATUT_VENTE")
const STATUT_PAYEMENT = require("../../constants/STATUT_PAYEMENT")
const JustificatifFiceChequeUpload = require("../../class/uploads/JustificatifFiceChequeUpload")
const IMAGES_DESTINATIONS = require("../../constants/IMAGES_DESTINATIONS")
const sequelize = require("../../utils/sequerize")
const { v4: uuidv4 } = require("uuid");
const Proprietaire = require("../../models/Proprietaire")


const findAll = async (req, res) => {
    try {
        const { rows = 10, first = 0, sortField, sortOrder, search, userid, statutdata, refventeMdata, clientdata, idUser } = req.query;

        const defaultSortField = "DATE_INSERTION";
        const defaultSortDirection = "DESC";

        const sortColumns = {
            paiement: {
                as: "paiement",
                fields: {
                    ID_PAIEMENT: 'ID_PAIEMENT',
                    REF_PAIEMENT: 'REF_PAIEMENT',
                    MONTANT_PAYE: 'MONTANT_PAYE',
                    MONTANT_REN: 'MONTANT_REN',
                    COMMENTAIRE: 'COMMENTAIRE',
                    MONTANT_PAIEMENT: "MONTANT_PAIEMENT",
                    DATE_INSERTION: 'paiement.DATE_INSERTION',
                    DATE_ECHEANCE: 'DATE_ECHEANCE'
                },
            },

            statut_paiement: {
                as: "statut_paiement",
                fields: {
                    ID_STATUT_PAYEMENT: 'ID_STATUT_PAYEMENT',
                    DESCRIPTION: 'DESCRIPTION',
                }
            },
            vente: {
                as: 'venteP',
                fields: {
                    ID_VENTE: 'ID_VENTE',
                    NUMERO_VENTE: 'NUMERO_VENTE',
                    TOTAL_VENTE: 'TOTAL_VENTE',
                    MONTANT_PAYE: 'MONTANT_PAYE',
                    RESTE_A_PAYE: 'RESTE_A_PAYE'
                }
            },
            utilisateur: {
                as: 'utilisateurcompt',
                fields: {
                    NOM: 'NOM',
                    PRENOM: 'PRENOM',
                }
            }
        };

        var orderColumn, orderDirection;

        // sorting
        var sortModel;
        if (sortField) {
            for (let key in sortColumns) {
                if (sortColumns[key].fields.hasOwnProperty(sortField)) {
                    sortModel = {
                        model: key,
                        as: sortColumns[key].as
                    };
                    orderColumn = sortColumns[key].fields[sortField];
                    break;
                }
            }
        }

        if (!orderColumn || !sortModel) {
            orderColumn = sortColumns.paiement.fields.DATE_INSERTION;
            sortModel = {
                model: 'paiement',
                as: sortColumns.paiement.as
            };
        }

        // ordering
        if (sortOrder == 1) {
            orderDirection = 'ASC';
        } else if (sortOrder == -1) {
            orderDirection = 'DESC';
        } else {
            orderDirection = defaultSortDirection;
        }

        // searching
        const globalSearchColumns = [
            'REF_PAIEMENT',
            'MONTANT_PAYE',
            'MONTANT_REN',
            'COMMENTAIRE',
            'MONTANT_PAIEMENT',
            '$venteP.NUMERO_VENTE$',
            '$venteP.clients.NOM_CLIENT$',
            '$statut_paiement.DESCRIPTION$',
            '$typepaiem.DESCRIPTION$',
            '$utilisateurcompt.NOM$',
            '$utilisateurcompt.PRENOM$'
        ];

        var globalSearchWhereLike = {};
        let useridinfo = {};
        let statutdatainfo = {};
        let refventeMdatainfo = {};
        let clientdatainfo = {}
        let proprietaireFilter = {};

        // Filtre par utilisateur/propriétaire
        if (idUser) {
            proprietaireFilter = { ID_PROPRIETAIRE: idUser };
        }


        // Filtre par statut de paiement
        if (statutdata) {
            statutdatainfo = { ID_STATUT_PAYEMENT: statutdata };
        }

        if (clientdata) {
            const findClient = await Ventes.findAll({
                where: {
                    ID_CLIENT: clientdata
                }
            })
            const idsventcleint = findClient.map(cl => cl.ID_VENTE)
            if (idsventcleint.length > 0) {
                clientdatainfo = { ID_VENTE: { [Op.in]: idsventcleint } };
            }

        }

        // Filtre par vente
        if (refventeMdata) {
            refventeMdatainfo = { ID_VENTE: refventeMdata };
        }

        // Filtre par utilisateur
        if (userid) {
            useridinfo = { ID_UTILISATEUR: userid };
        }

        // Recherche globale
        if (search && search.trim() != "") {
            const searchWildCard = {};
            globalSearchColumns.forEach(column => {
                searchWildCard[column] = {
                    [Op.substring]: search
                };
            });
            globalSearchWhereLike = {
                [Op.or]: searchWildCard
            };
        }

        const result = await Paiement.findAndCountAll({
            limit: parseInt(rows),
            offset: parseInt(first),
            order: [
                [sortModel, orderColumn, orderDirection]
            ],
            where: {
                ...globalSearchWhereLike,
                ...useridinfo,
                ...statutdatainfo,
                ...refventeMdatainfo,
                ...clientdatainfo,
                ...proprietaireFilter
            },
            include: [
                {
                    model: Ventes,
                    as: 'venteP',
                    required: false,
                    include: [
                        {
                            model: Client,
                            as: 'clients',
                            required: false,
                            attributes: ['ID_CLIENT', 'NOM_CLIENT', 'TEL']
                        },
                        {
                            model: Statut_ventes,
                            as: 'statVente',
                            required: false,
                        }
                    ]
                },

                {
                    model: Statut_payment,
                    as: 'statut_paiement',
                    required: false,
                },
                {
                    model: Utilisateurs,
                    as: 'utilisateurcompt',
                    required: false,
                    attributes: ['ID_UTILISATEUR', 'NOM', 'PRENOM', 'EMAIL']
                },
                {
                    model: Proprietaire,
                    as: 'proprietaire',
                    required: false,
                }
            ],
        });

        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Liste des paiements",
            result: {
                data: result.rows,
                totalRecords: result.count
            }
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
const FindOnepayement = async (req, res) => {
    try {
        const { ID_PAIEMENT } = req.params
        const onepayement = await Paiement.findOne({
            where: {
                ID_PAIEMENT: ID_PAIEMENT
            },
            include: [
                {
                    model: Ventes,
                    as: 'venteP',
                    required: false,
                    include: [{
                        model: Statut_ventes,
                        as: 'statVente',
                        required: false,
                    },
                    {
                        model: Client,
                        as: 'clients',
                        required: false,
                    },
                        // {
                        //     model: Proprietaire,
                        //     as: 'propriet'
                        // }
                    ]
                },
                {
                    model: Statut_payment,
                    as: 'statut_paiement',
                    required: false
                },
                // {
                //     model: Types_paiement,
                //     as: 'typepaiem',
                //     required: false
                // },
                {
                    model: Utilisateurs,
                    as: 'utilisateurcompt',
                    required: false
                },
            ]
        })

        if (onepayement) {
            res.status(RESPONSE_CODES.OK).json({
                statusCode: RESPONSE_CODES.OK,
                httpStatus: RESPONSE_STATUS.OK,
                message: "Paiement trouvé",
                result: onepayement
            })
        } else {
            res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Aucun paiement trouvé",
                result: onepayement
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
const Payercommande = async (req, res) => {
    // Démarrez une transaction Sequelize
    const transaction = await sequelize.transaction();

    try {
        const { ID_PAIEMENT } = req.params
        const { MONTANT_PAYE, DATE_PAIEMENT, DATE_ECHEANCE, COMMENTAIRE, NUMERO_CHEQUE, MODE_PAIEMENT } = req.body
        const files = req.files || {};
        const { CHEQUE } = files;
        const data = { ...req.body, ...req.files };

        const validation = new Validation(data, {
            MONTANT_PAYE: {
                required: true,
                alpha: true,
                number: true
            },
            DATE_PAIEMENT: {
                required: true,
            },
            NUMERO_CHEQUE: {
                alpha: true,
                length: [0, 50]
            },
            CHEQUE: {
                image: 4000000
            },
            MODE_PAIEMENT: {
                required: true,
            },
            COMMENTAIRE: {
                // alpha: true
            },
            DATE_ECHEANCE: {
                required: false
            }
        },
            {
                MONTANT_PAYE: {
                    required: 'Ce champ est obligatoire',
                    alpha: 'Le montant paye est invalide',
                    number: 'Le montant a payé doit etre un nombre réel'
                },
                DATE_PAIEMENT: {
                    required: 'Ce champ est obligatoire',
                },
                COMMENTAIRE: {
                    //required: 'Ce champ est obligatoire',
                    alpha: "La motif de validation est invalide"
                },
                DATE_ECHEANCE: {
                    //required: 'Ce champ est obligatoire',
                },
                MODE_PAIEMENT: {
                    required: 'Ce champ est obligatoire',
                },
                NUMERO_CHEQUE: {
                    length: 'Le Numéro de cheque  ne doit pas depasser max(50 caracteres)',
                    alpha: 'Le montant paye est invalide',
                },
                CHEQUE: {
                    // required: "Ce champ est obligatoire",
                    image: "L'image ne doit pas depasser 4Mo "
                },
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

        let userimage = null
        if (CHEQUE) {
            const userUpload = new JustificatifFiceChequeUpload();
            const { fileInfo } = await userUpload.upload(CHEQUE, false);
            userimage = `${req.protocol}://${req.get("host")}${IMAGES_DESTINATIONS.justificationCheque}/${fileInfo.fileName}`;
        }

        const numeroCheque = NUMERO_CHEQUE === "null" ? null : NUMERO_CHEQUE;

        //trouver paiement selon id paiement avec transaction
        const ven = await Paiement.findOne({
            where: {
                ID_PAIEMENT: ID_PAIEMENT
            },
            transaction // Ajouter la transaction
        })

        if (!ven) {
            await transaction.rollback(); // Rollback si paiement non trouvé
            return res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Paiement non trouvé",
            })
        }

        const idVente = ven.ID_VENTE

        const Stat = await Ventes.findOne({
            where: {
                ID_VENTE: idVente
            },
            include: {
                model: Statut_ventes,
                as: 'statVente',
                required: false
            },
            transaction // Ajouter la transaction
        })

        if (!Stat) {
            await transaction.rollback(); // Rollback si vente non trouvée
            return res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Vente non trouvée",
            })
        }

        const idStat = Stat.statVente?.ID_STATUT_VENTE
        const mVante = Stat.TOTAL_VENTE

        const detailPaiement = await Details_paiements.findAll({
            where: {
                ID_PAIEMENT: ID_PAIEMENT
            },
            transaction // Ajouter la transaction
        });

        let MontantTotalPayee = 0;
        detailPaiement.forEach(detail => {
            const Total = parseFloat(detail.MONTANT_PAYE);
            MontantTotalPayee += Total;
        });

        const montantPayeFloat = parseFloat(MONTANT_PAYE.replace(',', '.'));
        let mtotal = MontantTotalPayee + montantPayeFloat

        if (mVante < mtotal) {
            await transaction.rollback(); // Rollback si montant dépasse
            return res.status(RESPONSE_CODES.BAD_REQUEST).json({
                statusCode: RESPONSE_CODES.BAD_REQUEST,
                httpStatus: RESPONSE_STATUS.BAD_REQUEST,
                message: "Le montant payée ne dépasse pas le montant total de vente",
            })
        }
        let etatpaiement = idStat == STATUT_VENTE.NON_PAYE ? 0 : 1;


        //Vérifier si le statut vente est non paye
        if (idStat == STATUT_VENTE.NON_PAYE) {

            const paie = await Paiement.update({
                MONTANT_PAYE: montantPayeFloat,
                ID_UTILISATEUR: req.userId,
                DATE_PAIEMENT,
                COMMENTAIRE: COMMENTAIRE
            },
                {
                    where: {
                        ID_PAIEMENT: ID_PAIEMENT
                    },
                    transaction // Ajouter la transaction
                })

            const upda = await Details_paiements.create({
                ID_PAIEMENT: ID_PAIEMENT,
                MONTANT_PAYE: montantPayeFloat,
                DATE_PAIEMENT: DATE_PAIEMENT,
                ETAT: etatpaiement,
                MODE_PAIEMENT,
                CHEQUE: userimage,
                NUMERO_CHEQUE: numeroCheque,
                ID_UTILISATEUR: req.userId,
                ID_PROPRIETAIRE: req.userProprietaire
            }, { transaction }) // Ajouter la transaction

            const findoneP = await Paiement.findOne({
                where: {
                    ID_PAIEMENT: ID_PAIEMENT
                },
                transaction // Ajouter la transaction
            })

            const montantVer = parseFloat(mVante) - parseFloat(findoneP.MONTANT_PAYE)

            if (montantVer == 0) {
                await Paiement.update({
                    ID_STATUT_PAYEMENT: STATUT_PAYEMENT.PAYE,
                    DATE_ECHEANCE: null

                }, {
                    where: {
                        ID_PAIEMENT: ID_PAIEMENT
                    },
                    transaction // Ajouter la transaction
                })

                await Ventes.update({
                    ID_STATUT_VENTE: STATUT_VENTE.TOTALEMENT_PAYE,
                    MONTANT_PAYE: montantPayeFloat,
                    RESTE_A_PAYE: 0
                }, {
                    where: {
                        ID_VENTE: idVente
                    },
                    transaction // Ajouter la transaction
                })

            } else if (montantVer > 0) {
                await Paiement.update({
                    ID_STATUT_PAYEMENT: STATUT_PAYEMENT.PARTIELLEMENT_PAYEE,
                    DATE_ECHEANCE
                }, {
                    where: {
                        ID_PAIEMENT: ID_PAIEMENT
                    },
                    transaction // Ajouter la transaction
                })

                const restAp = parseFloat(mVante) - montantPayeFloat
                await Ventes.update({
                    ID_STATUT_VENTE: STATUT_VENTE.PARTIELLEMENT_PAYE,
                    MONTANT_PAYE: montantPayeFloat,
                    RESTE_A_PAYE: restAp
                }, {
                    where: {
                        ID_VENTE: idVente
                    },
                    transaction // Ajouter la transaction
                })
            }

        } else {
            // le statut vente n'est pas non paye
            const newMontant = parseFloat(ven.MONTANT_PAYE) + montantPayeFloat

            const lastUP = await Paiement.update({
                MONTANT_PAYE: newMontant,
                DATE_PAIEMENT,
                COMMENTAIRE: COMMENTAIRE
            }, {
                where: {
                    ID_PAIEMENT: ID_PAIEMENT
                },
                transaction // Ajouter la transaction
            })

            const upda = await Details_paiements.create({
                ID_PAIEMENT: ID_PAIEMENT,
                MONTANT_PAYE: montantPayeFloat,
                DATE_PAIEMENT: DATE_PAIEMENT,
                ETAT: 1,
                MODE_PAIEMENT,
                CHEQUE: userimage,
                NUMERO_CHEQUE: numeroCheque,
                ID_UTILISATEUR: req.userId,
                ID_PROPRIETAIRE: req.userProprietaire
            }, { transaction }) // Ajouter la transaction

            const findoneP = await Paiement.findOne({
                where: {
                    ID_PAIEMENT: ID_PAIEMENT
                },
                transaction // Ajouter la transaction
            })

            const montantVer = parseFloat(mVante) - parseFloat(findoneP.MONTANT_PAYE)

            if (montantVer == 0) {
                await Paiement.update({
                    ID_STATUT_PAYEMENT: STATUT_PAYEMENT.PAYE,
                    DATE_ECHEANCE: null
                }, {
                    where: {
                        ID_PAIEMENT: ID_PAIEMENT
                    },
                    transaction // Ajouter la transaction
                })

                await Ventes.update({
                    ID_STATUT_VENTE: STATUT_VENTE.TOTALEMENT_PAYE,
                    MONTANT_PAYE: newMontant,
                    RESTE_A_PAYE: 0
                }, {
                    where: {
                        ID_VENTE: idVente
                    },
                    transaction // Ajouter la transaction
                })

            } else if (montantVer > 0) {
                await Paiement.update({
                    DATE_ECHEANCE,
                    ID_STATUT_PAYEMENT: STATUT_PAYEMENT.PARTIELLEMENT_PAYEE,
                }, {
                    where: {
                        ID_PAIEMENT: ID_PAIEMENT
                    },
                    transaction // Ajouter la transaction
                })

                const restAp = parseFloat(mVante) - parseFloat(newMontant)
                await Ventes.update({
                    ID_STATUT_VENTE: STATUT_VENTE.PARTIELLEMENT_PAYE,
                    MONTANT_PAYE: newMontant,
                    RESTE_A_PAYE: restAp
                }, {
                    where: {
                        ID_VENTE: idVente
                    },
                    transaction // Ajouter la transaction
                })
            }
        }

        // Si tout s'est bien passé, valider la transaction
        await transaction.commit();

        return res.status(RESPONSE_CODES.CREATED).json({
            statusCode: RESPONSE_CODES.CREATED,
            httpStatus: RESPONSE_STATUS.CREATED,
            message: "Le paiement effectué avec succès",
        })

    } catch (error) {
        // En cas d'erreur, rollback de la transaction
        await transaction.rollback();

        console.log(error)
        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur, réessayer plus tard",
        })
    }
}
const findAllDetailsPaiem = async (req, res) => {
    try {
        const { rows = 10, first = 0, sortField, sortOrder, search, userid, refpaiementdata, statutdata, etatpaeiment, idUser } = req.query;
        const defaultSortField = "DATE_INSERTION";
        const defaultSortDirection = "DESC";

        const sortColumns = {
            details_paiements: {
                as: "details_paiements",
                fields: {
                    ID_DETAILS_PAIEM: "ID_DETAILS_PAIEM",
                    MONTANT_PAYE: "MONTANT_PAYE",
                    DATE_PAIEMENT: 'details_paiements.DATE_PAIEMENT',
                    DATE_INSERTION: 'DATE_INSERTION'
                },
            },
            paiement: {
                as: "paiem",
                fields: {
                    ID_PAIEMENT: 'ID_PAIEMENT',
                    REF_PAIEMENT: 'REF_PAIEMENT',
                }
            }

        };

        let orderColumn = defaultSortField;
        let orderDirection = defaultSortDirection;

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
            orderColumn = sortColumns.details_paiements.fields.DATE_INSERTION
            sortModel = {
                model: 'details_paiements',
                as: sortColumns.details_paiements.as
            }
        }

        // ordering
        if (sortOrder == 1) {
            orderDirection = "ASC";
        } else if (sortOrder == -1) {
            orderDirection = "DESC";
        }

        // searching
        const globalSearchColumns = [
            "MONTANT_PAYE",
            `$paiem.REF_PAIEMENT$`

        ];
        const globalSearchWhereLike = {};
        let useridinfo = {}
        let refpaiementdatainfo = {}
        let statutdatainfo = {}
        let etatpaeimentinfo = {}
        let proprietaireFilter = {}

        // Filtre par utilisateur/propriétaire
        if (idUser) {
            proprietaireFilter = { ID_PROPRIETAIRE: idUser };
        }




        if (userid) {
            // Exécuter les requêtes en parallèle pour améliorer les performances
            const [findVenteServ, findVenteMedi] = await Promise.all([
                Vente_service.findAll({ where: { ID_UTILISATEUR: userid } }),
                Vente.findAll({ where: { ID_UTILISATEUR: userid } })
            ]);

            // Extraire les IDs
            const finddataserv = findVenteServ.map(dt => dt.ID_VENTE_SERV);
            const findIdventeMed = findVenteMedi.map(vtm => vtm.ID_VENTE);

            // Vérifier si les listes contiennent des valeurs avant de faire la requête
            let Idspaiemntdata = [];
            if (finddataserv.length > 0 || findIdventeMed.length > 0) {
                const Idpaiemnt = await Paiement.findAll({
                    where: {
                        [Op.or]: [
                            ...(finddataserv.length > 0 ? [{
                                ID_VENTE: { [Op.in]: finddataserv },
                                // TYPE_VENTE: 1
                            }] : []),
                            ...(findIdventeMed.length > 0 ? [{
                                ID_VENTE: { [Op.in]: findIdventeMed },
                                // TYPE_VENTE: 2
                            }] : [])
                        ]
                    }
                });

                Idspaiemntdata = Idpaiemnt.map(idp => idp.ID_PAIEMENT);
            }

            // Création de l'objet useridinfo si des paiements existent
            useridinfo = Idspaiemntdata.length > 0 ? {
                ID_PAIEMENT: { [Op.in]: Idspaiemntdata }
            } : {};
        }



        if (refpaiementdata) {

            refpaiementdatainfo = { ID_PAIEMENT: refpaiementdata }
        }
        if (statutdata) {
            const idpaiement = await Paiement.findAll({
                where: {
                    ID_STATUT_PAYEMENT: statutdata
                }
            })

            const idpaiementdata = idpaiement.map(idp => idp.ID_PAIEMENT)
            statutdatainfo = {
                ID_PAIEMENT: {
                    [Op.in]: idpaiementdata
                }
            }

        }


        if (etatpaeiment) {
            var ETAT = null
            if (etatpaeiment == 0) {
                ETAT = 0
            } else if (etatpaeiment == 1) {
                ETAT = 1
            }
            if (ETAT != null) {
                etatpaeimentinfo = { ETAT: ETAT }
            }
        }



        if (search && search.trim() !== "") {
            const searchWildCard = globalSearchColumns.map((column) => ({
                [column]: { [Op.substring]: search },
            }));
            globalSearchWhereLike[Op.or] = searchWildCard;
        }

        const result = await Details_paiements.findAndCountAll({
            limit: parseInt(rows),
            offset: parseInt(first),
            order: [[orderColumn, orderDirection]],
            where: {
                ...globalSearchWhereLike,
                ...useridinfo,
                ...etatpaeimentinfo,
                ...refpaiementdatainfo,
                ...statutdatainfo,
                ...proprietaireFilter
            },
            include: [
                {
                    model: Paiement,
                    as: 'paiem',
                    required: false,
                    include: {
                        model: Statut_payment,
                        as: 'statut_paiement',
                        required: false
                    },
                },
                {
                    model: Proprietaire,
                    as: 'proprietaire',
                    required: false,
                }
            ]
        });


        res.status(RESPONSE_CODES.OK).json({
            statusCode: RESPONSE_CODES.OK,
            httpStatus: RESPONSE_STATUS.OK,
            message: "Liste des detail de paiement",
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
            message: "Erreur interne du serveur, réessayer plus tard",
        });
    }
};

const FindDetailsByPaiement = async (req, res) => {
    try {
        const { ID_PAIEMENT } = req.params

        const detailsPaiements = await Details_paiements.findAll({
            include: [{
                model: Paiement,
                as: 'paiem',
                required: true,
                where: {
                    ID_PAIEMENT: ID_PAIEMENT
                },
                include: [{
                    model: Ventes,
                    as: 'venteP',
                    required: false
                }]
            }, {
                model: Utilisateurs,
                as: "utilisateur",
                required: false
            }
            ]
        })

        if (detailsPaiements && detailsPaiements.length > 0) {
            res.status(RESPONSE_CODES.OK).json({
                statusCode: RESPONSE_CODES.OK,
                httpStatus: RESPONSE_STATUS.OK,
                message: "Les détails de paiement sont trouvés",
                result: detailsPaiements
            })
        } else {
            res.status(RESPONSE_CODES.NOT_FOUND).json({
                statusCode: RESPONSE_CODES.NOT_FOUND,
                httpStatus: RESPONSE_STATUS.NOT_FOUND,
                message: "Aucun détail de paiement trouvé pour cette vente",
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

//creer paiement 
const createPaiement = async (req, res) => {
    try {
        const { ID_PAIEMENT, ID_VENTE, ID_UTILISATEUR, MONTANT_PAYE, REF_PAIEMENT, MONTANT_REN, MONTANT_PAIEMENT, ID_STATUT_PAYEMENT, DATE_ECHEANCE, DATE_INSERTION, COMMENTAIRE,ID_PROPRIETAIRE } = req.body

        const data = { ...req.body };
        
        
        const validation = new Validation(

            data,
            {
                ID_VENTE: {
                    required: true,
                },
                ID_UTILISATEUR: {
                    required: true,
                },
                MONTANT_PAYE: {
                    required: false,
                },
                MONTANT_PAIEMENT: {
                    required: false
                },
                REF_PAIEMENT: {
                    required: true,
                },
                MONTANT_REN: {
                    required: false,
                },
                ID_STATUT_PAYEMENT: {
                    required: true,
                },
                DATE_ECHEANCE: {
                    required: false,
                },
                DATE_INSERTION: {
                    required: true,
                },
                COMMENTAIRE: {
                    required: false,
                }


            }, {
            ID_VENTE: {
                required: 'Ce champ est obligatoire',
            },
            ID_UTILISATEUR: {
                required: 'Ce champ est obligatoire',
            },
            MONTANT_PAYE: {
                required: 'Ce champ est obligatoire',
            },
            MONTANT_PAIEMENT: {
                required: 'Ce champ est obligatoire',
            },
            REF_PAIEMENT: {
                required: 'Ce champ est obligatoire',
            },
            MONTANT_REN: {
                required: 'Ce champ est obligatoire',
            },
            ID_STATUT_PAYEMENT: {
                required: 'Ce champ est obligatoire',
            },
            DATE_ECHEANCE: {
                required: 'Ce champ est obligatoire',
            },
            DATE_INSERTION: {
                required: 'Ce champ est obligatoire',
            },
            COMMENTAIRE: {
                required: 'Ce champ est obligatoire',
            }

        });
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

        const findpaiement = await Paiement.findOne({
            where: {
                ID_PAIEMENT
            }
        })

        if (findpaiement) {

            const findVente = await Ventes.findOne({
                where: { ID_VENTE: findpaiement.ID_VENTE }
            })

            const updatepaiement = await Paiement.update({
                MONTANT_PAYE,
                ID_STATUT_PAYEMENT,
                MONTANT_PAIEMENT
            }, {
                where: {
                    ID_PAIEMENT
                }
            })
            let totalVente = findVente.TOTAL_VENTE
            let reste = totalVente - MONTANT_PAYE
            let statut = reste > 0 ? STATUT_VENTE.PARTIELLEMENT_PAYE : STATUT_VENTE.TOTALEMENT_PAYE

            await Ventes.update({
                MONTANT_PAYE: MONTANT_PAYE,
                RESTE_A_PAYE: reste,
                ID_STATUT_VENTE: statut
            }, {
                where: {
                    ID_VENTE: findpaiement.ID_VENTE
                }
            })
            res.status(RESPONSE_CODES.CREATED).json({
                statusCode: RESPONSE_CODES.CREATED,
                httpStatus: RESPONSE_STATUS.CREATED,
                message: "Paiement  a bien ete modifie avec succes",
                // result: updatepaiement
            })


        } else {
            const paiement = await Paiement.create({
                ID_PAIEMENT,
                ID_VENTE,
                ID_UTILISATEUR,
                ID_PROPRIETAIRE,
                MONTANT_PAYE,
                REF_PAIEMENT,
                MONTANT_REN,
                ID_STATUT_PAYEMENT,
                DATE_ECHEANCE,
                DATE_INSERTION,
                COMMENTAIRE,
                MONTANT_PAIEMENT

            })
            res.status(RESPONSE_CODES.CREATED).json({
                statusCode: RESPONSE_CODES.CREATED,
                httpStatus: RESPONSE_STATUS.CREATED,
                message: "Paiement  a bien ete cree avec succes",
                result: paiement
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

//fonction pour synchronise detail paiement  du local vers le serveur 

const createDetailpaiement = async (req, res) => {

    try {
        const { ID_DETAILS_PAIEM, ID_PAIEMENT, ID_UTILISATEUR,ID_PROPRIETAIRE, MONTANT_PAYE, NUMERO_CHEQUE, MODE_PAIEMENT, CHEQUE, DATE_PAIEMENT, ETAT, DATE_INSERTION } = req.body;

        const data = { ...req.body };
        

        const validation = new Validation(
            data,
            {
                ID_DETAILS_PAIEM: {
                    required: true,
                },
                ID_PAIEMENT: {
                    required: true,
                },
                ID_UTILISATEUR: {
                    required: true,
                },
                MONTANT_PAYE: {
                    required: true,
                },
                NUMERO_CHEQUE: {
                    required: false,
                },
                MODE_PAIEMENT: {
                    required: true,
                },
                CHEQUE: {
                    required: false,
                },
                DATE_PAIEMENT: {
                    required: true,
                },
                DATE_INSERTION: {
                    required: true,
                }
            },
            {
                ID_DETAILS_PAIEM: {
                    required: 'Ce champ est obligatoire',
                },
                ID_UTILISATEUR: {
                    required: 'Ce champ est obligatoire',
                },
                MONTANT_PAYE: {
                    required: 'Ce champ est obligatoire',
                },
                ID_PAIEMENT: {
                    required: 'Ce champ est obligatoire',
                },
                MODE_PAIEMENT: {
                    required: 'Ce champ est obligatoire',
                },
                NUMERO_CHEQUE: {
                    required: "Ce champ n'est pas obligatoire",
                },
                CHEQUE: {
                    required: "Ce champ n'est pas obligatoire",
                },
                DATE_PAIEMENT: {
                    required: 'Ce champ est obligatoire',
                },
                DATE_INSERTION: {
                    required: 'Ce champ est obligatoire',
                }
            }
        );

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
        const etat = ETAT == 1 ? ETAT : 0

        const nouveauDetail = await Details_paiements.create({
            ID_DETAILS_PAIEM,
            ID_PAIEMENT,
            ID_UTILISATEUR,
            ID_PROPRIETAIRE,
            MODE_PAIEMENT,
            MONTANT_PAYE,
            ETAT: etat,
            DATE_PAIEMENT,
            DATE_INSERTION,
            NUMERO_CHEQUE: NUMERO_CHEQUE || null,
            CHEQUE: CHEQUE || null
        });

        res.status(RESPONSE_CODES.CREATED).json({
            statusCode: RESPONSE_CODES.CREATED,
            httpStatus: RESPONSE_STATUS.CREATED,
            message: "Détail de paiement créé et synchronisé avec succès",
            result: nouveauDetail
        });

    } catch (error) {
        // Rollback en cas d'erreur

        console.log(error);
        res.status(RESPONSE_CODES.INTERNAL_SERVER_ERROR).json({
            statusCode: RESPONSE_CODES.INTERNAL_SERVER_ERROR,
            httpStatus: RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
            message: "Erreur interne du serveur lors de la synchronisation",
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

module.exports = {
    findAll,
    FindOnepayement,
    Payercommande,
    FindDetailsByPaiement,
    findAllDetailsPaiem,
    createPaiement,
    createDetailpaiement
}